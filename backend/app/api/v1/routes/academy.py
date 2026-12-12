import asyncio
import json
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi import Request as FastAPIRequest

from app.core.auth import SupabasePrincipal, require_supabase_user
from app.core.config import Settings
from app.core.shared_rate_limit import SharedRateLimitUnavailable, allow_request
from app.schemas.academy import AcademyProgressResponse, AcademyProgressSaveRequest

router = APIRouter(prefix="/academy", tags=["academy"])


async def _check_limit(
    request: FastAPIRequest,
    user: SupabasePrincipal,
    response: Response,
) -> None:
    settings: Settings = request.app.state.settings
    try:
        allowed, retry_after = await allow_request(
            settings=settings,
            local_limiter=request.app.state.academy_progress_limiter,
            scope="academy_progress",
            identity=str(user.user_id),
            limit=settings.academy_progress_requests_per_minute,
        )
    except SharedRateLimitUnavailable:
        raise HTTPException(status_code=503, detail="academy_progress_unavailable") from None
    if not allowed:
        response.headers["Retry-After"] = str(retry_after)
        raise HTTPException(status_code=429, detail="academy_progress_rate_limited")


def _store_call(
    request: FastAPIRequest,
    path: str,
    *,
    method: str = "GET",
    body: bytes | None = None,
) -> object:
    settings: Settings = request.app.state.settings
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(status_code=503, detail="academy_progress_unavailable")
    key = settings.supabase_service_role_key
    headers = {"apikey": key, "Authorization": f"Bearer {key}", "Accept": "application/json"}
    if body is not None:
        headers.update(
            {
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates,return=representation",
            }
        )
    req = Request(
        settings.supabase_url.rstrip("/") + "/rest/v1/academy_progress" + path,
        data=body,
        headers=headers,
        method=method,
    )
    try:
        with urlopen(req, timeout=settings.academy_progress_timeout_seconds) as response:
            raw = response.read(16_384 + 1)
            if len(raw) > 16_384:
                raise HTTPException(
                    status_code=503,
                    detail="academy_progress_unavailable",
                )
            return json.loads(raw) if raw else None
    except HTTPError as error:
        raise HTTPException(
            status_code=503,
            detail="academy_progress_unavailable",
        ) from error
    except (URLError, TimeoutError, OSError, ValueError):
        raise HTTPException(status_code=503, detail="academy_progress_unavailable") from None


@router.get("/progress", response_model=AcademyProgressResponse)
async def read_progress(
    request: FastAPIRequest,
    response: Response,
    user: SupabasePrincipal = Depends(require_supabase_user),
) -> AcademyProgressResponse:
    response.headers["Cache-Control"] = "no-store"
    await _check_limit(request, user, response)
    params = urlencode({"select": "lesson_slug", "user_id": f"eq.{user.user_id}"})
    rows = await asyncio.to_thread(_store_call, request, f"?{params}")
    if not isinstance(rows, list) or len(rows) > 6:
        raise HTTPException(status_code=503, detail="academy_progress_unavailable")
    lessons = [row.get("lesson_slug") for row in rows if isinstance(row, dict)]
    allowed = {
        "fake-job",
        "bank-impersonation",
        "delivery-fee",
        "investment-promise",
        "prize-fee",
        "phishing-link",
    }
    if len(lessons) != len(rows) or any(slug not in allowed for slug in lessons):
        raise HTTPException(status_code=503, detail="academy_progress_unavailable")
    return AcademyProgressResponse(completed_lessons=lessons)


@router.put("/progress", status_code=204)
async def save_progress(
    body: AcademyProgressSaveRequest,
    request: FastAPIRequest,
    response: Response,
    user: SupabasePrincipal = Depends(require_supabase_user),
) -> None:
    response.headers["Cache-Control"] = "no-store"
    await _check_limit(request, user, response)
    payload = json.dumps(
        {"user_id": str(user.user_id), "lesson_slug": body.lesson_id},
        separators=(",", ":"),
    ).encode()
    query = "?on_conflict=user_id,lesson_slug"
    await asyncio.to_thread(_store_call, request, query, method="POST", body=payload)


@router.delete("/progress", status_code=204)
async def clear_progress(
    request: FastAPIRequest,
    response: Response,
    user: SupabasePrincipal = Depends(require_supabase_user),
) -> None:
    response.headers["Cache-Control"] = "no-store"
    await _check_limit(request, user, response)
    query = urlencode({"user_id": f"eq.{user.user_id}"})
    await asyncio.to_thread(_store_call, request, f"?{query}", method="DELETE")
