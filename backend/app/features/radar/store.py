import asyncio
import json
from datetime import UTC, date, datetime
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from uuid import UUID, uuid4

from app.core.config import Settings
from app.features.radar.evidence_storage import report_evidence_path, upload_report_evidence
from app.schemas.moderation import (
    ManageAlertRequest,
    ModerationDecision,
    PublishAlertRequest,
)
from app.schemas.radar import AlertFilters, ReportCreate


class ReportStoreUnavailable(Exception):
    pass


class ReportStoreFailure(Exception):
    pass


class ModerationConflict(Exception):
    pass


class ModerationForbidden(Exception):
    pass


def _base_url(settings: Settings) -> str:
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise ReportStoreUnavailable
    return settings.supabase_url.rstrip("/") + "/rest/v1"


def _request(
    url: str,
    *,
    key: str,
    method: str = "GET",
    body: bytes | None = None,
    prefer: str | None = None,
    conflict_on_4xx: bool = False,
    timeout: float,
    user_token: str | None = None,
) -> object:
    # With user_token, PostgREST runs as that user (RLS applies) and key is the publishable key.
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {user_token or key}",
        "Accept": "application/json",
    }
    if body is not None:
        headers["Content-Type"] = "application/json"
    if prefer:
        headers["Prefer"] = prefer
    request = Request(url, data=body, headers=headers, method=method)
    try:
        with urlopen(request, timeout=timeout) as response:
            raw = response.read(256 * 1024 + 1)
            if len(raw) > 256 * 1024:
                raise ReportStoreFailure
            return json.loads(raw) if raw else None
    except HTTPError as error:
        if conflict_on_4xx and error.code == 403:
            raise ModerationForbidden from None
        if conflict_on_4xx and error.code in (400, 404, 409, 422):
            raise ModerationConflict from None
        raise ReportStoreFailure from error
    except (URLError, TimeoutError, OSError, ValueError) as error:
        raise ReportStoreFailure from error


async def submit_report(
    report: ReportCreate,
    settings: Settings,
    evidence_png: bytes | None = None,
    reporter_user_id: UUID | None = None,
) -> str:
    base_url = _base_url(settings)
    report_uuid = uuid4()
    evidence_path = report_evidence_path(report_uuid) if evidence_png else None
    payload = {
        "category": report.category.value,
        "encounter_channel": report.encounter_channel.value,
        "district": report.district.value if report.district else None,
        "occurred_on": report.occurred_on.isoformat(),
        "language": report.language,
        "description": report.description or None,
        "follow_up_consent": report.follow_up_consent,
        "follow_up_email": report.follow_up_email if report.follow_up_consent else None,
        "retention_acknowledged": report.retention_acknowledged,
        "status": "evidence_pending" if evidence_png else "submitted",
        "id": str(report_uuid),
        "evidence_path": evidence_path,
    }
    if reporter_user_id is not None:
        payload["reporter_user_id"] = str(reporter_user_id)
        payload["account_link_consented_at"] = datetime.now(UTC).isoformat()
    body = json.dumps(payload, separators=(",", ":")).encode("utf-8")

    def insert() -> object:
        return _request(
            f"{base_url}/reports?select=id",
            key=settings.supabase_service_role_key or "",
            method="POST",
            body=body,
            prefer="return=representation",
            timeout=settings.report_storage_timeout_seconds,
        )

    result = await asyncio.to_thread(insert)
    if not isinstance(result, list) or not result or not isinstance(result[0], dict):
        raise ReportStoreFailure
    report_id = result[0].get("id")
    if report_id != str(report_uuid):
        raise ReportStoreFailure
    if evidence_png and evidence_path:
        try:
            await upload_report_evidence(settings, evidence_path, evidence_png)
            update = json.dumps({"status": "submitted"}, separators=(",", ":")).encode()
            activated = await asyncio.to_thread(lambda: _request(
                f"{base_url}/reports?id=eq.{report_uuid}&status=eq.evidence_pending",
                key=settings.supabase_service_role_key or "", method="PATCH", body=update,
                prefer="return=representation", timeout=settings.report_storage_timeout_seconds,
            ))
            if (
                not isinstance(activated, list)
                or len(activated) != 1
                or not isinstance(activated[0], dict)
                or activated[0].get("status") != "submitted"
            ):
                raise ReportStoreFailure
        except Exception:
            # Keep pending row/path for the authenticated retention job if compensation fails.
            raise ReportStoreFailure from None
    return report_id


async def get_profile_username(user_id: UUID, settings: Settings) -> str | None:
    """Username of an account, or None if it has not chosen one."""
    base_url = _base_url(settings)
    params = urlencode([("select", "username"), ("user_id", f"eq.{user_id}"), ("limit", "1")])
    result = await asyncio.to_thread(lambda: _request(
        f"{base_url}/profiles?{params}",
        key=settings.supabase_service_role_key or "",
        timeout=settings.report_storage_timeout_seconds,
    ))
    if not isinstance(result, list):
        raise ReportStoreFailure
    if not result:
        return None
    username = result[0].get("username") if isinstance(result[0], dict) else None
    return username if isinstance(username, str) else None


async def list_reporter_reports(access_token: str, settings: Settings) -> list[dict[str, object]]:
    """The caller's own linked reports, read as that user so RLS and column grants apply."""
    if not settings.supabase_url or not settings.supabase_publishable_key:
        raise ReportStoreUnavailable
    base_url = settings.supabase_url.rstrip("/") + "/rest/v1"
    params = urlencode([
        ("select", "id,category,status,created_at,delete_at"),
        ("status", "neq.evidence_pending"),
        ("delete_at", f"gt.{datetime.now(UTC).isoformat()}"),
        ("order", "created_at.desc"),
        ("limit", "50"),
    ])
    result = await asyncio.to_thread(lambda: _request(
        f"{base_url}/reports?{params}",
        key=settings.supabase_publishable_key or "",
        user_token=access_token,
        timeout=settings.report_storage_timeout_seconds,
    ))
    if not isinstance(result, list) or any(not isinstance(row, dict) for row in result):
        raise ReportStoreFailure
    return result


async def get_report_evidence_path(report_id: UUID, settings: Settings) -> str | None:
    base_url = _base_url(settings)
    def select() -> object:
        params = urlencode([
            ("select", "evidence_path,status,delete_at"),
            ("id", f"eq.{report_id}"),
            ("limit", "1"),
        ])
        return _request(
            f"{base_url}/reports?{params}",
            key=settings.supabase_service_role_key or "",
            timeout=settings.report_storage_timeout_seconds,
        )
    result = await asyncio.to_thread(select)
    if not isinstance(result, list) or not result:
        return None
    row = result[0]
    if not isinstance(row, dict) or row.get("status") == "evidence_pending":
        return None
    try:
        expires_at = datetime.fromisoformat(str(row["delete_at"]).replace("Z", "+00:00"))
    except (KeyError, TypeError, ValueError):
        raise ReportStoreFailure from None
    if expires_at <= datetime.now(UTC):
        return None
    path = row.get("evidence_path")
    return path if isinstance(path, str) else None


async def list_expired_report_evidence(
    settings: Settings,
    limit: int = 100,
) -> list[dict[str, object]]:
    base_url = _base_url(settings)
    result = await asyncio.to_thread(lambda: _request(
        f"{base_url}/rpc/scamshield_expired_report_evidence",
        key=settings.supabase_service_role_key or "", method="POST",
        body=json.dumps({"p_limit": min(max(limit, 1), 100)}).encode(),
        timeout=settings.report_storage_timeout_seconds,
    ))
    if not isinstance(result, list) or any(not isinstance(row, dict) for row in result):
        raise ReportStoreFailure
    return result


async def finalize_expired_evidence(
    report_id: UUID,
    path: str,
    pending: bool,
    settings: Settings,
) -> None:
    base_url = _base_url(settings)
    if pending:
        await asyncio.to_thread(lambda: _request(
            f"{base_url}/reports?id=eq.{report_id}&status=eq.evidence_pending",
            key=settings.supabase_service_role_key or "", method="DELETE",
            prefer="return=minimal", timeout=settings.report_storage_timeout_seconds,
        ))
    else:
        body = json.dumps({"evidence_path": None}, separators=(",", ":")).encode()
        await asyncio.to_thread(lambda: _request(
            f"{base_url}/reports?id=eq.{report_id}&evidence_path=eq.{path}",
            key=settings.supabase_service_role_key or "", method="PATCH", body=body,
            prefer="return=minimal", timeout=settings.report_storage_timeout_seconds,
        ))


async def list_public_alerts(filters: AlertFilters, settings: Settings) -> list[dict[str, object]]:
    base_url = _base_url(settings)
    params: list[tuple[str, str]] = [
        (
            "select",
            "id,status,category,district,first_seen,last_seen,report_count,public_summary,language,last_reviewed_at",
        ),
        ("status", "eq.published"),
        ("order", "last_seen.desc"),
        ("limit", str(filters.limit)),
    ]
    if filters.category:
        params.append(("category", f"eq.{filters.category.value}"))
    if filters.district:
        params.append(("district", f"eq.{filters.district.value}"))
    if filters.language:
        params.append(("language", f"eq.{filters.language}"))
    if filters.date_from:
        params.append(("last_seen", f"gte.{filters.date_from.isoformat()}"))
    if filters.date_to:
        params.append(("first_seen", f"lte.{filters.date_to.isoformat()}"))

    def select() -> object:
        return _request(
            f"{base_url}/alerts?{urlencode(params)}",
            key=settings.supabase_service_role_key or "",
            timeout=settings.report_storage_timeout_seconds,
        )

    result = await asyncio.to_thread(select)
    if not isinstance(result, list):
        raise ReportStoreFailure
    # The REST role bypasses RLS. Repeat the publication and aggregation checks here.
    return [
        row for row in result
        if isinstance(row, dict)
        and row.get("status") == "published"
        and isinstance(row.get("report_count"), int)
        and row["report_count"] >= 3
        and isinstance(row.get("public_summary"), str)
    ]


async def is_moderator(user_id: UUID, settings: Settings) -> bool:
    base_url = _base_url(settings)

    def check() -> object:
        return _request(
            f"{base_url}/rpc/scamshield_is_moderator",
            key=settings.supabase_service_role_key or "",
            method="POST",
            body=json.dumps({"p_user_id": str(user_id)}).encode("utf-8"),
            timeout=settings.report_storage_timeout_seconds,
        )

    result = await asyncio.to_thread(check)
    if not isinstance(result, bool):
        raise ReportStoreFailure
    return result


async def list_moderation_reports(
    settings: Settings,
    *,
    limit: int,
    received_from: date | None = None,
) -> list[dict[str, object]]:
    base_url = _base_url(settings)
    fields = (
        "id,category,encounter_channel,district,occurred_on,language,description,"
        "follow_up_consent,follow_up_email,status,created_at,delete_at,evidence_path,"
        # Username of a reporter who chose to link the report (RW-06); null otherwise.
        "reporter:profiles!reports_reporter_user_id_fkey(username)"
    )
    params = urlencode(
        [
            ("select", fields),
            (
                "status",
                "in.(submitted,triage,needs_redaction,duplicate_candidate,"
                "approved_for_publication)",
            ),
            ("delete_at", f"gt.{datetime.now(UTC).isoformat()}"),
            *(
                # Midnight in Sri Lanka time on the chosen day.
                [("created_at", f"gte.{received_from.isoformat()}T00:00:00+05:30")]
                if received_from
                else []
            ),
            ("order", "created_at.asc"),
            ("limit", str(limit)),
        ]
    )

    def select() -> object:
        return _request(
            f"{base_url}/reports?{params}",
            key=settings.supabase_service_role_key or "",
            timeout=settings.report_storage_timeout_seconds,
        )

    result = await asyncio.to_thread(select)
    if not isinstance(result, list) or any(not isinstance(row, dict) for row in result):
        raise ReportStoreFailure
    return result


async def list_moderation_alerts(settings: Settings, *, limit: int = 50) -> list[dict[str, object]]:
    base_url = _base_url(settings)
    fields = (
        "id,category,district,first_seen,last_seen,report_count,public_summary,language,last_reviewed_at"
    )
    params = urlencode(
        [
            ("select", fields),
            ("status", "eq.published"),
            ("report_count", "gte.3"),
            ("order", "last_reviewed_at.desc"),
            ("limit", str(limit)),
        ]
    )

    def select() -> object:
        return _request(
            f"{base_url}/alerts?{params}",
            key=settings.supabase_service_role_key or "",
            timeout=settings.report_storage_timeout_seconds,
        )

    result = await asyncio.to_thread(select)
    if not isinstance(result, list) or any(not isinstance(row, dict) for row in result):
        raise ReportStoreFailure
    return result


async def list_moderation_audit(settings: Settings, *, limit: int = 50) -> list[dict[str, object]]:
    base_url = _base_url(settings)
    key = settings.supabase_service_role_key or ""

    def select(table: str, kind: str) -> list[dict[str, object]]:
        fields = (
            "report_id,moderator_id,action,reason,from_status,to_status,created_at"
            if kind == "report"
            else "alert_id,moderator_id,action,reason,from_status,to_status,created_at"
        )
        params = urlencode([
            ("select", fields),
            ("order", "created_at.desc"),
            ("limit", str(limit)),
        ])
        result = _request(
            f"{base_url}/{table}?{params}",
            key=key,
            timeout=settings.report_storage_timeout_seconds,
        )
        if not isinstance(result, list) or any(not isinstance(row, dict) for row in result):
            raise ReportStoreFailure
        target_key = "report_id" if kind == "report" else "alert_id"
        return [
            {
                "kind": kind,
                "target_id": row.get(target_key),
                "moderator_id": row.get("moderator_id"),
                "action": row.get("action"),
                "reason": row.get("reason"),
                "from_status": row.get("from_status"),
                "to_status": row.get("to_status"),
                "created_at": row.get("created_at"),
            }
            for row in result
        ]

    report_events, alert_events = await asyncio.gather(
        asyncio.to_thread(select, "moderation_events", "report"),
        asyncio.to_thread(select, "alert_moderation_events", "alert"),
    )
    merged = report_events + alert_events
    try:
        merged.sort(
            key=lambda event: datetime.fromisoformat(
                str(event["created_at"]).replace("Z", "+00:00")
            ),
            reverse=True,
        )
    except (KeyError, TypeError, ValueError):
        raise ReportStoreFailure from None
    return merged[:limit]


async def get_moderation_trends(moderator_id: UUID, settings: Settings) -> dict[str, object]:
    return await _call_moderation_rpc(
        "scamshield_moderation_trends",
        {"p_moderator_id": str(moderator_id)},
        settings,
    )


async def get_public_district_counts(
    filters: AlertFilters,
    settings: Settings,
) -> list[dict[str, object]]:
    """Published-alert totals per district; the database drops districts below three."""
    base_url = _base_url(settings)
    body = json.dumps(
        {
            "p_category": filters.category.value if filters.category else None,
            "p_language": filters.language,
            "p_date_from": filters.date_from.isoformat() if filters.date_from else None,
            "p_date_to": filters.date_to.isoformat() if filters.date_to else None,
        },
        separators=(",", ":"),
    ).encode("utf-8")

    def call() -> object:
        return _request(
            f"{base_url}/rpc/scamshield_public_district_counts",
            key=settings.supabase_service_role_key or "",
            method="POST",
            body=body,
            timeout=settings.report_storage_timeout_seconds,
        )

    result = await asyncio.to_thread(call)
    if not isinstance(result, list) or any(not isinstance(row, dict) for row in result):
        raise ReportStoreFailure
    # Repeat the threshold here so a database change can never expose a small count.
    return [
        row for row in result
        if isinstance(row.get("report_count"), int) and row["report_count"] >= 3
    ]


async def get_moderation_analytics(moderator_id: UUID, settings: Settings) -> dict[str, object]:
    return await _call_moderation_rpc(
        "scamshield_moderation_analytics",
        {"p_moderator_id": str(moderator_id)},
        settings,
    )


async def record_moderation_decision(
    report_id: UUID,
    moderator_id: UUID,
    decision: ModerationDecision,
    settings: Settings,
) -> dict[str, object]:
    return await _call_moderation_rpc(
        "scamshield_moderate_report",
        {
            "p_report_id": str(report_id),
            "p_moderator_id": str(moderator_id),
            "p_action": decision.action,
            "p_reason": decision.reason,
        },
        settings,
    )


async def link_duplicate_report(
    report_id: UUID,
    duplicate_of: UUID,
    moderator_id: UUID,
    settings: Settings,
) -> dict[str, object]:
    return await _call_moderation_rpc(
        "scamshield_link_duplicate_report",
        {
            "p_report_id": str(report_id),
            "p_duplicate_of": str(duplicate_of),
            "p_moderator_id": str(moderator_id),
        },
        settings,
    )


async def publish_moderated_alert(
    request: PublishAlertRequest,
    moderator_id: UUID,
    settings: Settings,
) -> dict[str, object]:
    return await _call_moderation_rpc(
        "scamshield_publish_alert",
        {
            "p_report_ids": [str(report_id) for report_id in request.report_ids],
            "p_moderator_id": str(moderator_id),
            "p_category": request.category.value,
            "p_district": request.district.value if request.district else None,
            "p_first_seen": request.first_seen.isoformat(),
            "p_last_seen": request.last_seen.isoformat(),
            "p_language": request.language,
            "p_public_summary": request.public_summary,
            "p_reason": request.reason,
        },
        settings,
    )


async def manage_moderated_alert(
    alert_id: UUID,
    moderator_id: UUID,
    change: ManageAlertRequest,
    settings: Settings,
) -> dict[str, object]:
    return await _call_moderation_rpc(
        "scamshield_moderate_alert",
        {
            "p_alert_id": str(alert_id),
            "p_moderator_id": str(moderator_id),
            "p_action": change.action,
            "p_reason": change.reason,
            "p_expected_last_reviewed_at": change.expected_last_reviewed_at.isoformat(),
            "p_public_summary": change.public_summary,
        },
        settings,
    )


async def _call_moderation_rpc(
    function_name: str,
    payload: dict[str, object],
    settings: Settings,
) -> dict[str, object]:
    base_url = _base_url(settings)

    def call() -> object:
        return _request(
            f"{base_url}/rpc/{function_name}",
            key=settings.supabase_service_role_key or "",
            method="POST",
            body=json.dumps(payload, separators=(",", ":")).encode("utf-8"),
            conflict_on_4xx=True,
            timeout=settings.report_storage_timeout_seconds,
        )

    result = await asyncio.to_thread(call)
    if not isinstance(result, dict):
        raise ReportStoreFailure
    return result
