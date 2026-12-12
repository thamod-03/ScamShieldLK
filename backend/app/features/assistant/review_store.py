import asyncio
import json
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from uuid import UUID

from app.core.config import Settings
from app.schemas.assistant_review import (
    AssistantSourceProposalRequest,
    AssistantSourceReviewDecision,
)

_MAX_RESPONSE_BYTES = 3 * 1024 * 1024


class AssistantReviewUnavailable(Exception):
    pass


class AssistantReviewConflict(Exception):
    pass


class AssistantReviewForbidden(Exception):
    pass


def _base_url(settings: Settings) -> tuple[str, str]:
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise AssistantReviewUnavailable
    return settings.supabase_url.rstrip("/") + "/rest/v1", settings.supabase_service_role_key


def _request(
    url: str,
    key: str,
    *,
    payload: object | None = None,
    conflict_on_4xx: bool = False,
    timeout: float,
) -> object:
    body = None if payload is None else json.dumps(payload, separators=(",", ":")).encode("utf-8")
    headers = {
        "apikey": key,
        "Authorization": f"Bearer {key}",
        "Accept": "application/json",
    }
    if body is not None:
        headers["Content-Type"] = "application/json"
    request = Request(url, data=body, headers=headers, method="POST")
    try:
        with urlopen(request, timeout=timeout) as response:
            raw = response.read(_MAX_RESPONSE_BYTES + 1)
            if len(raw) > _MAX_RESPONSE_BYTES:
                raise AssistantReviewUnavailable
            return json.loads(raw) if raw else None
    except HTTPError as error:
        if conflict_on_4xx and error.code == 403:
            raise AssistantReviewForbidden from None
        if conflict_on_4xx and error.code in (400, 404, 409, 422):
            raise AssistantReviewConflict from None
        raise AssistantReviewUnavailable from error
    except (URLError, TimeoutError, OSError, ValueError) as error:
        raise AssistantReviewUnavailable from error


async def _rpc(
    function_name: str,
    payload: dict[str, object],
    settings: Settings,
    *,
    conflict_on_4xx: bool = False,
) -> object:
    base_url, key = _base_url(settings)
    return await asyncio.to_thread(
        _request,
        f"{base_url}/rpc/{function_name}",
        key,
        payload=payload,
        conflict_on_4xx=conflict_on_4xx,
        timeout=settings.assistant_search_timeout_seconds,
    )


async def is_assistant_source_reviewer(user_id: UUID, settings: Settings) -> bool:
    result = await _rpc(
        "scamshield_is_assistant_source_reviewer",
        {"p_user_id": str(user_id)},
        settings,
    )
    if not isinstance(result, bool):
        raise AssistantReviewUnavailable
    return result


async def list_assistant_sources_for_review(
    reviewer_id: UUID,
    status: str | None,
    limit: int,
    settings: Settings,
) -> list[dict[str, object]]:
    result = await _rpc(
        "scamshield_list_assistant_sources_for_review",
        {"p_reviewer_id": str(reviewer_id), "p_status": status, "p_limit": limit},
        settings,
    )
    if not isinstance(result, list) or any(not isinstance(row, dict) for row in result):
        raise AssistantReviewUnavailable
    return result


async def propose_assistant_source(
    reviewer_id: UUID,
    proposal: AssistantSourceProposalRequest,
    settings: Settings,
) -> dict[str, object]:
    result = await _rpc(
        "scamshield_propose_assistant_source",
        {
            "p_reviewer_id": str(reviewer_id),
            "p_source_id": proposal.source_id,
            "p_publisher": proposal.publisher,
            "p_title": proposal.title,
            "p_canonical_url": str(proposal.canonical_url),
            "p_language": proposal.language,
            "p_publication_date": (
                proposal.publication_date.isoformat() if proposal.publication_date else None
            ),
            "p_chunks": [chunk.model_dump() for chunk in proposal.chunks],
        },
        settings,
        conflict_on_4xx=True,
    )
    if not isinstance(result, dict):
        raise AssistantReviewUnavailable
    return result


async def decide_assistant_source(
    reviewer_id: UUID,
    source_id: str,
    decision: AssistantSourceReviewDecision,
    settings: Settings,
) -> dict[str, object]:
    result = await _rpc(
        "scamshield_review_assistant_source",
        {
            "p_reviewer_id": str(reviewer_id),
            "p_source_id": source_id,
            "p_action": decision.action,
            "p_reason": decision.reason,
            "p_review_due_on": (
                decision.review_due_on.isoformat() if decision.review_due_on else None
            ),
        },
        settings,
        conflict_on_4xx=True,
    )
    if not isinstance(result, dict):
        raise AssistantReviewUnavailable
    return result
