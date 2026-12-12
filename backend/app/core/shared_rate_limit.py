import asyncio
import hashlib
import hmac
import json
import math
from typing import Protocol
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from app.core.config import Settings


class SharedRateLimitUnavailable(Exception):
    """The shared limiter could not make a safe allow/deny decision."""


class LocalLimiter(Protocol):
    def allow(self, key: str) -> bool: ...


async def allow_request(
    *,
    settings: Settings,
    local_limiter: LocalLimiter,
    scope: str,
    identity: str,
    limit: int,
    window_seconds: int = 60,
) -> tuple[bool, int]:
    """Use Postgres in configured deployments; keep local development self-contained."""
    if settings.supabase_url and settings.supabase_service_role_key:
        return await consume_shared_limit(
            settings=settings,
            scope=scope,
            identity=identity,
            limit=limit,
            window_seconds=window_seconds,
        )
    if settings.environment == "production":
        raise SharedRateLimitUnavailable
    return local_limiter.allow(identity), window_seconds


async def consume_shared_limit(
    *,
    settings: Settings,
    scope: str,
    identity: str,
    limit: int,
    window_seconds: int = 60,
) -> tuple[bool, int]:
    """Consume one fixed-window quota using an HMAC pseudonym and atomic DB RPC."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise SharedRateLimitUnavailable
    key = settings.supabase_service_role_key.encode("utf-8")
    material = f"scamshield-rate-limit-v1\0{scope}\0{identity}".encode()
    key_hash = hmac.new(key, material, hashlib.sha256).hexdigest()
    body = json.dumps(
        {
            "p_key_hash": key_hash,
            "p_scope": scope,
            "p_limit": limit,
            "p_window_seconds": window_seconds,
        },
        separators=(",", ":"),
    ).encode("utf-8")
    request = Request(
        f"{settings.supabase_url.rstrip('/')}/rest/v1/rpc/scamshield_consume_rate_limit",
        data=body,
        headers={
            "apikey": settings.supabase_service_role_key,
            "Authorization": f"Bearer {settings.supabase_service_role_key}",
            "Accept": "application/json",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        response = await asyncio.to_thread(
            _post,
            request,
            settings.shared_rate_limit_timeout_seconds,
        )
        if not isinstance(response, dict):
            raise SharedRateLimitUnavailable
        allowed = response.get("allowed")
        retry_after = response.get("retry_after")
        if not isinstance(allowed, bool) or not isinstance(retry_after, (int, float)):
            raise SharedRateLimitUnavailable
        return allowed, max(1, min(3600, math.ceil(retry_after)))
    except SharedRateLimitUnavailable:
        raise
    except (HTTPError, URLError, TimeoutError, OSError, ValueError, TypeError):
        raise SharedRateLimitUnavailable from None


def _post(request: Request, timeout: float) -> object:
    with urlopen(request, timeout=timeout) as response:
        raw = response.read(4096 + 1)
    if len(raw) > 4096:
        raise SharedRateLimitUnavailable
    return json.loads(raw) if raw else None
