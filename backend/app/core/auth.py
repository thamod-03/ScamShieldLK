import asyncio
import json
from functools import lru_cache
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from uuid import UUID

import jwt
from fastapi import Depends, HTTPException, status
from fastapi import Request as FastAPIRequest
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient, PyJWKClientConnectionError, PyJWKClientError

from app.core.config import Settings
from app.core.shared_rate_limit import SharedRateLimitUnavailable, allow_request

_ASYMMETRIC_ALGORITHMS = {"ES256", "RS256"}
_MAX_TOKEN_CHARS = 8_192
_MAX_RESPONSE_BYTES = 65_536
_bearer = HTTPBearer(auto_error=False, scheme_name="Supabase access token")


class AuthRejected(Exception):
    pass


class AuthUnavailable(Exception):
    pass


class SupabasePrincipal:
    def __init__(self, user_id: UUID, app_metadata: dict[str, Any]) -> None:
        self.user_id = user_id
        self.app_metadata = app_metadata


@lru_cache(maxsize=8)
def _jwks_client(jwks_url: str, timeout: float) -> PyJWKClient:
    return PyJWKClient(jwks_url, cache_jwk_set=True, lifespan=300, timeout=timeout)


def _decode_hs256_claims(token: str, issuer: str) -> dict[str, Any]:
    try:
        return jwt.decode(
            token,
            key="",
            algorithms=["HS256"],
            issuer=issuer,
            audience="authenticated",
            options={
                "verify_signature": False,
                "verify_exp": True,
                "verify_nbf": True,
                "verify_iss": True,
                "verify_aud": True,
                "require": ["sub", "iss", "aud", "exp", "role"],
            },
        )
    except jwt.PyJWTError as error:
        raise AuthRejected from error


def _fetch_hs256_user(token: str, settings: Settings) -> dict[str, Any]:
    if not settings.supabase_publishable_key or not settings.supabase_url:
        raise AuthUnavailable
    request = Request(
        f"{settings.supabase_url.rstrip('/')}/auth/v1/user",
        headers={
            "apikey": settings.supabase_publishable_key,
            "Authorization": f"Bearer {token}",
            "Accept": "application/json",
        },
    )
    try:
        with urlopen(request, timeout=settings.auth_verification_timeout_seconds) as response:
            raw = response.read(_MAX_RESPONSE_BYTES + 1)
            if len(raw) > _MAX_RESPONSE_BYTES:
                raise AuthUnavailable
            payload = json.loads(raw)
    except HTTPError as error:
        if error.code == 429:
            raise AuthUnavailable from None
        if 400 <= error.code < 500:
            raise AuthRejected from None
        raise AuthUnavailable from None
    except (URLError, TimeoutError, OSError, ValueError) as error:
        raise AuthUnavailable from error
    if not isinstance(payload, dict):
        raise AuthUnavailable
    return payload


def _verify_token_sync(token: str, settings: Settings) -> SupabasePrincipal:
    if len(token) > _MAX_TOKEN_CHARS or not settings.supabase_url:
        raise AuthRejected
    issuer = settings.supabase_url.rstrip("/") + "/auth/v1"
    try:
        header = jwt.get_unverified_header(token)
    except jwt.PyJWTError as error:
        raise AuthRejected from error

    algorithm = header.get("alg")
    claims: dict[str, Any]
    user: dict[str, Any] | None = None
    if algorithm == "HS256":
        claims = _decode_hs256_claims(token, issuer)
        user = _fetch_hs256_user(token, settings)
        if user.get("id") != claims.get("sub"):
            raise AuthRejected
    elif algorithm in _ASYMMETRIC_ALGORITHMS:
        jwks_url = f"{issuer}/.well-known/jwks.json"
        try:
            signing_key = _jwks_client(
                jwks_url,
                settings.auth_verification_timeout_seconds,
            ).get_signing_key_from_jwt(token)
        except PyJWKClientConnectionError as error:
            raise AuthUnavailable from error
        except PyJWKClientError as error:
            raise AuthRejected from error
        if signing_key.algorithm_name != algorithm:
            raise AuthRejected
        try:
            claims = jwt.decode(
                token,
                signing_key.key,
                algorithms=[algorithm],
                issuer=issuer,
                audience="authenticated",
                options={"require": ["sub", "iss", "aud", "exp", "role"]},
            )
        except jwt.PyJWTError as error:
            raise AuthRejected from error
    else:
        raise AuthRejected

    if claims.get("role") != "authenticated":
        raise AuthRejected
    try:
        user_id = UUID(str(claims.get("sub")))
    except (ValueError, TypeError, AttributeError) as error:
        raise AuthRejected from error

    app_metadata = claims.get("app_metadata") if user is None else user.get("app_metadata")
    if not isinstance(app_metadata, dict):
        app_metadata = {}
    return SupabasePrincipal(user_id=user_id, app_metadata=app_metadata)


async def verify_access_token(token: str, settings: Settings) -> SupabasePrincipal:
    try:
        return await asyncio.to_thread(_verify_token_sync, token, settings)
    except (AuthRejected, AuthUnavailable):
        raise
    except Exception as error:
        # Provider/network/parser failures never turn into an authorization grant.
        raise AuthUnavailable from error


async def bearer_credentials(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> HTTPAuthorizationCredentials | None:
    """Optional bearer token, for routes that verify it only when a feature needs it."""
    return credentials


async def require_supabase_user(
    request: FastAPIRequest,
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> SupabasePrincipal:
    if credentials is None or credentials.scheme.casefold() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="authentication_required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    try:
        token_algorithm = jwt.get_unverified_header(credentials.credentials).get("alg")
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="invalid_access_token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from None
    if token_algorithm == "HS256":
        client_host = request.client.host if request.client else "unknown"
        try:
            allowed, retry_after = await allow_request(
                settings=request.app.state.settings,
                local_limiter=request.app.state.auth_server_limiter,
                scope="auth_hs256",
                identity=client_host,
                limit=30,
            )
        except SharedRateLimitUnavailable:
            raise HTTPException(
                status_code=503,
                detail="authentication_unavailable",
            ) from None
        if not allowed:
            raise HTTPException(
                status_code=429,
                detail="authentication_rate_limited",
                headers={"Retry-After": str(retry_after)},
            )
    try:
        return await verify_access_token(credentials.credentials, request.app.state.settings)
    except AuthRejected:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="invalid_access_token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from None
    except AuthUnavailable:
        raise HTTPException(status_code=503, detail="authentication_unavailable") from None
