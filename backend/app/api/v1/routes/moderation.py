import re
from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from pydantic import ValidationError

from app.core.auth import SupabasePrincipal, require_supabase_user
from app.core.shared_rate_limit import SharedRateLimitUnavailable, allow_request
from app.features.radar.duplicates import find_possible_duplicate_pairs
from app.features.radar.evidence_storage import EvidenceStorageFailure, create_report_evidence_url
from app.features.radar.store import (
    ModerationConflict,
    ModerationForbidden,
    ReportStoreFailure,
    ReportStoreUnavailable,
    get_moderation_analytics,
    get_moderation_trends,
    get_report_evidence_path,
    is_moderator,
    link_duplicate_report,
    list_moderation_alerts,
    list_moderation_audit,
    list_moderation_reports,
    manage_moderated_alert,
    publish_moderated_alert,
    record_moderation_decision,
)
from app.schemas.moderation import (
    LinkDuplicateReceipt,
    LinkDuplicateRequest,
    ManageAlertReceipt,
    ManageAlertRequest,
    ModerationAlert,
    ModerationAlertList,
    ModerationAnalytics,
    ModerationAuditEvent,
    ModerationAuditList,
    ModerationDecision,
    ModerationDecisionReceipt,
    ModerationEvidenceAccess,
    ModerationQueue,
    ModerationReport,
    ModerationTrends,
    PublishAlertReceipt,
    PublishAlertRequest,
)

router = APIRouter(prefix="/moderation", tags=["scam-radar-moderation"])


def _summary_privacy_flags(value: str) -> list[str]:
    """Return safe pattern labels only; never include matching content in errors."""
    checks = {
        "email": r"\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b",
        "phone": r"(?<!\w)(?:\+?\d[\d ()-]{7,}\d)(?!\w)",
        "long_number": r"(?<!\d)\d{8,}(?!\d)",
        "url": r"\b(?:https?://|www\.)\S+",
    }
    return [label for label, pattern in checks.items() if re.search(pattern, value, re.IGNORECASE)]


def _require_summary_review(value: str) -> None:
    flags = _summary_privacy_flags(value)
    if flags:
        raise HTTPException(
            status_code=422,
            detail={"code": "summary_privacy_review_required", "patterns": flags},
        )


async def _require_moderator(principal: SupabasePrincipal, request: Request) -> None:
    try:
        allowed = await is_moderator(principal.user_id, request.app.state.settings)
    except (ReportStoreUnavailable, ReportStoreFailure):
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None
    if not allowed:
        raise HTTPException(status_code=403, detail="moderator_access_required")


@router.get(
    "/reports",
    response_model=ModerationQueue,
    summary="List private reports for moderator review",
)
async def get_moderation_queue(
    request: Request,
    principal: SupabasePrincipal = Depends(require_supabase_user),
    limit: int = Query(default=30, ge=1, le=50),
    received_from: date | None = Query(
        default=None,
        description="Only reports received on or after this Sri Lanka calendar date.",
    ),
) -> ModerationQueue:
    await _require_moderator(principal, request)
    try:
        rows = await list_moderation_reports(
            request.app.state.settings,
            limit=limit,
            received_from=received_from,
        )
        reports = []
        for row in rows:
            if row.get("follow_up_consent") is not True:
                row["follow_up_email"] = None
            row["evidence_available"] = bool(row.get("evidence_path"))
            reporter = row.pop("reporter", None)
            row["reporter_username"] = (
                reporter.get("username") if isinstance(reporter, dict) else None
            )
            reports.append(ModerationReport.model_validate(row))
        related: dict[UUID, set[UUID]] = {report.id: set() for report in reports}
        for left, right in find_possible_duplicate_pairs(reports):
            related[left.id].add(right.id)
            related[right.id].add(left.id)
        reports = [
            report.model_copy(update={"possible_duplicate_ids": sorted(related[report.id])})
            for report in reports
        ]
    except (ReportStoreUnavailable, ReportStoreFailure, ValidationError, TypeError):
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None
    return ModerationQueue(reports=reports, count=len(reports))


@router.get("/reports/{report_id}/evidence", response_model=ModerationEvidenceAccess)
async def get_report_evidence(
    report_id: UUID,
    request: Request,
    response: Response,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> ModerationEvidenceAccess:
    response.headers["Cache-Control"] = "no-store"
    await _require_moderator(principal, request)
    try:
        allowed, retry = await allow_request(
            settings=request.app.state.settings,
            local_limiter=request.app.state.evidence_limiter,
            scope="moderation_evidence", identity=str(principal.user_id), limit=20,
        )
        if not allowed:
            response.headers["Retry-After"] = str(retry)
            raise HTTPException(status_code=429, detail="moderation_rate_limited")
        path = await get_report_evidence_path(report_id, request.app.state.settings)
        if not path:
            raise HTTPException(status_code=404, detail="evidence_not_found")
        signed_url = await create_report_evidence_url(request.app.state.settings, path)
        return ModerationEvidenceAccess(signed_url=signed_url)
    except SharedRateLimitUnavailable:
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None
    except (ReportStoreFailure, ReportStoreUnavailable, EvidenceStorageFailure):
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None


@router.post(
    "/reports/{report_id}/decision",
    response_model=ModerationDecisionReceipt,
    summary="Record a moderator decision for a private report",
)
async def decide_report(
    report_id: UUID,
    decision: ModerationDecision,
    request: Request,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> ModerationDecisionReceipt:
    await _require_moderator(principal, request)
    try:
        result = await record_moderation_decision(
            report_id,
            principal.user_id,
            decision,
            request.app.state.settings,
        )
        return ModerationDecisionReceipt(
            report_id=UUID(str(result["report_id"])),
            status=str(result["status"]),
        )
    except ModerationConflict:
        raise HTTPException(status_code=409, detail="report_state_conflict") from None
    except ModerationForbidden:
        raise HTTPException(status_code=403, detail="moderator_access_required") from None
    except (KeyError, ValueError, ReportStoreUnavailable, ReportStoreFailure, ValidationError):
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None


@router.post(
    "/reports/{report_id}/duplicate-link",
    response_model=LinkDuplicateReceipt,
    summary="Close a report as a confirmed duplicate of another report",
)
async def link_duplicate(
    report_id: UUID,
    link: LinkDuplicateRequest,
    request: Request,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> LinkDuplicateReceipt:
    await _require_moderator(principal, request)
    if link.duplicate_of == report_id:
        raise HTTPException(status_code=422, detail="duplicate_link_self")
    try:
        result = await link_duplicate_report(
            report_id,
            link.duplicate_of,
            principal.user_id,
            request.app.state.settings,
        )
        return LinkDuplicateReceipt(
            report_id=UUID(str(result["report_id"])),
            duplicate_of=UUID(str(result["duplicate_of"])),
            status="rejected",
        )
    except ModerationConflict:
        raise HTTPException(status_code=409, detail="duplicate_link_conflict") from None
    except ModerationForbidden:
        raise HTTPException(status_code=403, detail="moderator_access_required") from None
    except (KeyError, ValueError, ReportStoreUnavailable, ReportStoreFailure, ValidationError):
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None


@router.get(
    "/alerts",
    response_model=ModerationAlertList,
    summary="List published public alerts for moderator review",
)
async def get_moderation_alerts(
    request: Request,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> ModerationAlertList:
    await _require_moderator(principal, request)
    try:
        rows = await list_moderation_alerts(request.app.state.settings)
        alerts = [ModerationAlert.model_validate(row) for row in rows]
    except (ReportStoreUnavailable, ReportStoreFailure, ValidationError, TypeError):
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None
    return ModerationAlertList(alerts=alerts, count=len(alerts))


@router.get(
    "/audit",
    response_model=ModerationAuditList,
    summary="Read recent ScamRadar moderation audit events",
)
async def get_moderation_audit(
    request: Request,
    principal: SupabasePrincipal = Depends(require_supabase_user),
    limit: int = Query(default=50, ge=1, le=100),
) -> ModerationAuditList:
    await _require_moderator(principal, request)
    try:
        rows = await list_moderation_audit(request.app.state.settings, limit=limit)
        events = [ModerationAuditEvent.model_validate(row) for row in rows]
    except (ReportStoreUnavailable, ReportStoreFailure, ValidationError, TypeError):
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None
    return ModerationAuditList(events=events, count=len(events))


@router.get(
    "/analytics",
    response_model=ModerationAnalytics,
    summary="Read privacy-minimized ScamRadar moderation analytics",
)
async def get_moderation_analytics_summary(
    request: Request,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> ModerationAnalytics:
    await _require_moderator(principal, request)
    try:
        result = await get_moderation_analytics(principal.user_id, request.app.state.settings)
        return ModerationAnalytics.model_validate(result)
    except (ReportStoreUnavailable, ReportStoreFailure, ValidationError, TypeError, ValueError):
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None


@router.get(
    "/trends",
    response_model=ModerationTrends,
    summary="Compare recent report volumes to spot emerging patterns",
)
async def get_moderation_trend_summary(
    request: Request,
    response: Response,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> ModerationTrends:
    response.headers["Cache-Control"] = "no-store"
    await _require_moderator(principal, request)
    try:
        result = await get_moderation_trends(principal.user_id, request.app.state.settings)
        return ModerationTrends.model_validate(result)
    except (ReportStoreUnavailable, ReportStoreFailure, ValidationError, TypeError, ValueError):
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None
    except (ModerationConflict, ModerationForbidden):
        raise HTTPException(status_code=403, detail="moderator_access_required") from None


@router.post(
    "/alerts/publish",
    response_model=PublishAlertReceipt,
    summary="Publish an anonymized alert from eligible grouped reports",
)
async def publish_alert(
    publication: PublishAlertRequest,
    request: Request,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> PublishAlertReceipt:
    await _require_moderator(principal, request)
    _require_summary_review(publication.public_summary)
    try:
        result = await publish_moderated_alert(
            publication,
            principal.user_id,
            request.app.state.settings,
        )
        return PublishAlertReceipt(
            alert_id=UUID(str(result["alert_id"])),
            report_count=int(result["report_count"]),
            status="published",
        )
    except ModerationConflict:
        raise HTTPException(
            status_code=409,
            detail="reports_not_eligible_for_publication",
        ) from None
    except ModerationForbidden:
        raise HTTPException(status_code=403, detail="moderator_access_required") from None
    except (KeyError, ValueError, TypeError, ReportStoreUnavailable, ReportStoreFailure):
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None


@router.post(
    "/alerts/{alert_id}/decision",
    response_model=ManageAlertReceipt,
    summary="Correct or withdraw a published ScamRadar alert",
)
async def decide_alert(
    alert_id: UUID,
    change: ManageAlertRequest,
    request: Request,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> ManageAlertReceipt:
    await _require_moderator(principal, request)
    if change.action == "correct_summary" and change.public_summary:
        _require_summary_review(change.public_summary)
    try:
        result = await manage_moderated_alert(
            alert_id,
            principal.user_id,
            change,
            request.app.state.settings,
        )
        return ManageAlertReceipt(
            alert_id=UUID(str(result["alert_id"])),
            action=str(result["action"]),
            status=str(result["status"]),
        )
    except ModerationConflict:
        raise HTTPException(status_code=409, detail="alert_state_conflict") from None
    except ModerationForbidden:
        raise HTTPException(status_code=403, detail="moderator_access_required") from None
    except (KeyError, ValueError, TypeError, ReportStoreUnavailable, ReportStoreFailure):
        raise HTTPException(status_code=503, detail="moderation_unavailable") from None
