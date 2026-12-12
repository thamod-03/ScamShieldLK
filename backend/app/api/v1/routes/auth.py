import asyncio
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi import Request as FastAPIRequest

from app.core.auth import SupabasePrincipal, require_supabase_user
from app.core.shared_rate_limit import SharedRateLimitUnavailable, allow_request
from app.schemas.auth import AuthSession

router = APIRouter(prefix="/auth", tags=["authentication"])


class _RejectRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


@router.get(
    "/session",
    response_model=AuthSession,
    summary="Validate a Supabase access token and return its subject",
)
async def get_session(
    response: Response,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> AuthSession:
    response.headers["Cache-Control"] = "no-store"
    return AuthSession(user_id=principal.user_id)


def _delete_auth_user(request: FastAPIRequest, user_id: str) -> None:
    settings = request.app.state.settings
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(status_code=503, detail="account_deletion_unavailable")
    key = settings.supabase_service_role_key
    provider_request = Request(
        f"{settings.supabase_url.rstrip('/')}/auth/v1/admin/users/{user_id}",
        headers={"apikey": key, "Authorization": f"Bearer {key}", "Accept": "application/json"},
        method="DELETE",
    )
    try:
        with build_opener(_RejectRedirects).open(
            provider_request,
            timeout=settings.auth_verification_timeout_seconds,
        ) as provider_response:
            if len(provider_response.read(16_385)) > 16_384:
                raise HTTPException(status_code=503, detail="account_deletion_unavailable")
    except HTTPError as error:
        raise HTTPException(status_code=503, detail="account_deletion_unavailable") from error
    except (URLError, TimeoutError, OSError):
        raise HTTPException(status_code=503, detail="account_deletion_unavailable") from None


@router.delete(
    "/account",
    status_code=204,
    summary="Delete the authenticated account and its account-owned records",
)
async def delete_account(
    request: FastAPIRequest,
    response: Response,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> None:
    response.headers["Cache-Control"] = "no-store"
    settings = request.app.state.settings
    try:
        allowed, retry_after = await allow_request(
            settings=settings,
            local_limiter=request.app.state.account_deletion_limiter,
            scope="auth_account_delete",
            identity=str(principal.user_id),
            limit=2,
        )
    except SharedRateLimitUnavailable:
        raise HTTPException(status_code=503, detail="account_deletion_unavailable") from None
    if not allowed:
        response.headers["Retry-After"] = str(retry_after)
        raise HTTPException(status_code=429, detail="account_deletion_rate_limited")
    await asyncio.to_thread(_delete_auth_user, request, str(principal.user_id))
