import json
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from fastapi import HTTPException

from app.core.config import Settings
from app.schemas.assistant import AssistantSourceCitation

_MAX_RESPONSE_BYTES = 32_768


def count_approved_sources(settings: Settings) -> int:
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(status_code=503, detail="assistant_sources_unavailable")

    key = settings.supabase_service_role_key
    request = Request(
        settings.supabase_url.rstrip("/")
        + "/rest/v1/rpc/scamshield_count_approved_assistant_sources",
        data=b"{}",
        headers={
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Accept": "application/json",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=settings.assistant_search_timeout_seconds) as response:
            raw = response.read(33)
            if len(raw) > 32:
                raise HTTPException(status_code=503, detail="assistant_sources_unavailable")
            count = json.loads(raw)
    except (HTTPError, URLError, TimeoutError, OSError, ValueError) as error:
        raise HTTPException(status_code=503, detail="assistant_sources_unavailable") from error
    if isinstance(count, bool) or not isinstance(count, int) or not 0 <= count <= 1000:
        raise HTTPException(status_code=503, detail="assistant_sources_unavailable")
    return count


def record_assistant_feedback(
    *,
    language: str,
    helpful: bool,
    settings: Settings,
) -> None:
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(status_code=503, detail="assistant_feedback_unavailable")
    key = settings.supabase_service_role_key
    request = Request(
        settings.supabase_url.rstrip("/")
        + "/rest/v1/rpc/scamshield_record_assistant_feedback",
        data=json.dumps(
            {"p_language": language, "p_helpful": helpful},
            separators=(",", ":"),
        ).encode(),
        headers={
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Accept": "application/json",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=settings.assistant_search_timeout_seconds) as response:
            raw = response.read(33)
            if len(raw) > 32:
                raise HTTPException(status_code=503, detail="assistant_feedback_unavailable")
            accepted = json.loads(raw)
    except (HTTPError, URLError, TimeoutError, OSError, ValueError) as error:
        raise HTTPException(status_code=503, detail="assistant_feedback_unavailable") from error
    if accepted is not True:
        raise HTTPException(status_code=503, detail="assistant_feedback_unavailable")


def search_approved_sources(
    *,
    question: str,
    language: str,
    settings: Settings,
) -> list[AssistantSourceCitation]:
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(status_code=503, detail="assistant_sources_unavailable")

    key = settings.supabase_service_role_key
    payload = json.dumps(
        {"p_query": question, "p_language": language, "p_limit": 5},
        separators=(",", ":"),
    ).encode("utf-8")
    request = Request(
        settings.supabase_url.rstrip("/")
        + "/rest/v1/rpc/scamshield_search_assistant_sources",
        data=payload,
        headers={
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Accept": "application/json",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=settings.assistant_search_timeout_seconds) as response:
            raw = response.read(_MAX_RESPONSE_BYTES + 1)
            if len(raw) > _MAX_RESPONSE_BYTES:
                raise HTTPException(status_code=503, detail="assistant_sources_unavailable")
            rows = json.loads(raw)
    except HTTPError as error:
        raise HTTPException(status_code=503, detail="assistant_sources_unavailable") from error
    except (URLError, TimeoutError, OSError, ValueError) as error:
        raise HTTPException(status_code=503, detail="assistant_sources_unavailable") from error

    if not isinstance(rows, list) or len(rows) > 5:
        raise HTTPException(status_code=503, detail="assistant_sources_unavailable")
    try:
        return [AssistantSourceCitation.model_validate(row) for row in rows]
    except (TypeError, ValueError):
        raise HTTPException(status_code=503, detail="assistant_sources_unavailable") from None
