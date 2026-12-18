import base64
import binascii
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from fastapi.security import HTTPAuthorizationCredentials
from pydantic import ValidationError

from app.core.auth import SupabasePrincipal, bearer_credentials, require_supabase_user
from app.core.shared_rate_limit import SharedRateLimitUnavailable, allow_request
from app.features.detector.image_ocr import (
    InvalidScreenshot,
    ScreenshotTooLarge,
    normalize_screenshot_evidence,
)
from app.features.radar.store import (
    ReportStoreFailure,
    ReportStoreUnavailable,
    get_profile_username,
    get_public_district_counts,
    list_public_alerts,
    list_reporter_reports,
    submit_report,
)
from app.schemas.radar import (
    AlertFilters,
    AlertList,
    DistrictCountList,
    MyReport,
    MyReportList,
    PublicAlert,
    ReportCreate,
    ReportIntakeAvailability,
    ReportReceipt,
    ScamCategory,
    SriLankaDistrict,
)

router = APIRouter(tags=["scam-radar"])


@router.get(
    "/radar/availability",
    response_model=ReportIntakeAvailability,
    summary="Report whether private ScamRadar intake is enabled",
)
async def get_report_intake_availability(
    request: Request,
    response: Response,
) -> ReportIntakeAvailability:
    response.headers["Cache-Control"] = "no-store"
    return ReportIntakeAvailability(
        intake_enabled=request.app.state.settings.radar_intake_ready,
    )


@router.get(
    "/alerts",
    response_model=AlertList,
    summary="List published anonymized ScamRadar alerts",
)
async def get_alerts(
    response: Response,
    request: Request,
    category: ScamCategory | None = None,
    district: SriLankaDistrict | None = None,
    language: str | None = Query(default=None, pattern="^(en|si|ta)$"),
    date_from: date | None = None,
    date_to: date | None = None,
    limit: int = Query(default=20, ge=1, le=50),
) -> AlertList:
    response.headers["Cache-Control"] = "no-store"
    if date_from and date_to and date_from > date_to:
        raise HTTPException(status_code=422, detail="invalid_date_range")
    filters = AlertFilters(
        category=category,
        district=district,
        language=language,
        date_from=date_from,
        date_to=date_to,
        limit=limit,
    )
    try:
        rows = await list_public_alerts(filters, request.app.state.settings)
    except ReportStoreUnavailable as error:
        raise HTTPException(status_code=503, detail="scamradar_unavailable") from error
    except ReportStoreFailure as error:
        raise HTTPException(status_code=503, detail="scamradar_unavailable") from error

    try:
        alerts = [
            PublicAlert(
                id=row["id"],
                category=row["category"],
                district=row.get("district"),
                first_seen=row["first_seen"],
                last_seen=row["last_seen"],
                report_count=row["report_count"],
                summary=row["public_summary"],
                language=row["language"],
                last_reviewed_at=row["last_reviewed_at"],
            )
            for row in rows
        ]
    except (KeyError, ValidationError, TypeError):
        raise HTTPException(status_code=503, detail="scamradar_unavailable") from None
    return AlertList(alerts=alerts)


@router.get(
    "/alerts/districts",
    response_model=DistrictCountList,
    summary="Community-submission totals per district from published alerts",
)
async def get_alert_districts(
    response: Response,
    request: Request,
    category: ScamCategory | None = None,
    language: str | None = Query(default=None, pattern="^(en|si|ta)$"),
    date_from: date | None = None,
    date_to: date | None = None,
) -> DistrictCountList:
    response.headers["Cache-Control"] = "no-store"
    if date_from and date_to and date_from > date_to:
        raise HTTPException(status_code=422, detail="invalid_date_range")
    filters = AlertFilters(
        category=category, language=language, date_from=date_from, date_to=date_to
    )
    try:
        rows = await get_public_district_counts(filters, request.app.state.settings)
        return DistrictCountList.model_validate({"districts": rows})
    except (ReportStoreUnavailable, ReportStoreFailure, ValidationError, TypeError):
        raise HTTPException(status_code=503, detail="scamradar_unavailable") from None


@router.post(
    "/reports",
    response_model=ReportReceipt,
    status_code=201,
    summary="Submit a private community report for moderation",
)
async def create_report(
    report: ReportCreate,
    request: Request,
    response: Response,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_credentials),
) -> ReportReceipt:
    response.headers["Cache-Control"] = "no-store"
    if not request.app.state.settings.radar_intake_ready:
        raise HTTPException(status_code=503, detail="radar_intake_disabled")
    client_host = request.client.host if request.client else "unknown"
    try:
        allowed, retry_after = await allow_request(
            settings=request.app.state.settings,
            local_limiter=request.app.state.report_limiter,
            scope="report",
            identity=client_host,
            limit=request.app.state.settings.report_requests_per_minute,
        )
    except SharedRateLimitUnavailable:
        raise HTTPException(status_code=503, detail="report_submission_unavailable") from None
    if not allowed:
        response.headers["Retry-After"] = str(retry_after)
        raise HTTPException(status_code=429, detail="report_rate_limited")
    # The token is read only when the reporter explicitly chose to link the report.
    reporter_user_id = None
    if report.account_link:
        principal = await require_supabase_user(request, credentials)
        try:
            username = await get_profile_username(principal.user_id, request.app.state.settings)
        except (ReportStoreUnavailable, ReportStoreFailure) as error:
            raise HTTPException(status_code=503, detail="report_submission_unavailable") from error
        if username is None:
            raise HTTPException(status_code=409, detail="report_account_link_needs_username")
        reporter_user_id = principal.user_id
    try:
        evidence_png = None
        if report.evidence_image_base64 and report.evidence_image_mime_type:
            try:
                encoded = report.evidence_image_base64
                if len(encoded) % 4 or len(encoded) > 6_990_508:
                    raise InvalidScreenshot
                raw = base64.b64decode(encoded, validate=True)
                if len(raw) > 5 * 1024 * 1024:
                    raise ScreenshotTooLarge
                evidence_png = normalize_screenshot_evidence(raw, report.evidence_image_mime_type)
                if len(evidence_png) > 5 * 1024 * 1024:
                    raise ScreenshotTooLarge
            except (binascii.Error, InvalidScreenshot):
                raise HTTPException(status_code=422, detail="report_invalid_evidence") from None
            except ScreenshotTooLarge:
                raise HTTPException(status_code=413, detail="report_evidence_too_large") from None
        report_id = await submit_report(
            report,
            request.app.state.settings,
            evidence_png=evidence_png,
            reporter_user_id=reporter_user_id,
        )
    except ReportStoreUnavailable as error:
        raise HTTPException(status_code=503, detail="report_submission_unavailable") from error
    except ReportStoreFailure as error:
        raise HTTPException(status_code=503, detail="report_submission_unavailable") from error
    return ReportReceipt(
        report_id=report_id,
        status="submitted",
        private_data_retention_days=90,
        evidence_received=evidence_png is not None,
        account_linked=reporter_user_id is not None,
    )


# Internal moderation states shown to a reporter in plain terms.
_REPORTER_STATUS = {
    "submitted": "received",
    "triage": "in_review",
    "needs_redaction": "in_review",
    "duplicate_candidate": "in_review",
    "approved_for_publication": "in_review",
    "published": "included_in_alert",
    "rejected": "closed",
}


@router.get(
    "/reports/mine",
    response_model=MyReportList,
    summary="Status of the signed-in reporter's account-linked reports (no content)",
)
async def get_my_reports(
    request: Request,
    response: Response,
    principal: SupabasePrincipal = Depends(require_supabase_user),
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_credentials),
) -> MyReportList:
    response.headers["Cache-Control"] = "no-store"
    if credentials is None:  # pragma: no cover - require_supabase_user already rejects this
        raise HTTPException(status_code=401, detail="authentication_required")
    try:
        rows = await list_reporter_reports(credentials.credentials, request.app.state.settings)
    except (ReportStoreUnavailable, ReportStoreFailure) as error:
        raise HTTPException(status_code=503, detail="my_reports_unavailable") from error
    reports = []
    for row in rows:
        status = _REPORTER_STATUS.get(str(row.get("status")))
        if status is None:
            continue
        reports.append(MyReport.model_validate({
            "id": row.get("id"),
            "category": row.get("category"),
            "status": status,
            "submitted_at": row.get("created_at"),
            "delete_at": row.get("delete_at"),
        }))
    return MyReportList(reports=reports)
