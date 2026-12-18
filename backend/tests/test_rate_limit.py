import asyncio
from types import SimpleNamespace
from urllib.error import URLError

import jwt
import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from app.core import auth, shared_rate_limit
from app.core.config import Settings
from app.core.rate_limit import InProcessRateLimiter
from app.core.shared_rate_limit import SharedRateLimitUnavailable, allow_request


def run_allow(settings, limiter=None):
    return asyncio.run(
        allow_request(
            settings=settings,
            local_limiter=limiter or InProcessRateLimiter(limit=1),
            scope="assistant",
            identity="127.0.0.1",
            limit=1,
        )
    )


def test_in_process_limiter_blocks_after_limit() -> None:
    limiter = InProcessRateLimiter(limit=2)
    assert [limiter.allow("a"), limiter.allow("a"), limiter.allow("a")] == [True, True, False]
    assert limiter.allow("b") is True


def test_development_without_database_uses_local_limiter(make_settings) -> None:
    limiter = InProcessRateLimiter(limit=1)
    settings = make_settings(environment="development")
    assert run_allow(settings, limiter) == (True, 60)
    assert run_allow(settings, limiter) == (False, 60)


def test_production_without_database_fails_closed(make_settings) -> None:
    with pytest.raises(SharedRateLimitUnavailable):
        run_allow(make_settings(environment="production"))


@pytest.fixture
def shared_settings(make_settings):
    return make_settings(
        environment="production",
        SUPABASE_URL="https://project.example.test",
        SUPABASE_SERVICE_ROLE_KEY="service-role-test-value",
    )


@pytest.mark.parametrize(
    "response",
    [None, [], {"allowed": "yes", "retry_after": 1}, {"allowed": True}, {"retry_after": 3}],
)
def test_malformed_limiter_response_fails_closed(shared_settings, monkeypatch, response) -> None:
    monkeypatch.setattr(shared_rate_limit, "_post", lambda request, timeout: response)
    with pytest.raises(SharedRateLimitUnavailable):
        run_allow(shared_settings)


@pytest.mark.parametrize("error", [URLError("down"), TimeoutError(), ValueError("bad json")])
def test_limiter_outage_fails_closed(shared_settings, monkeypatch, error) -> None:
    def fail(request, timeout):
        raise error

    monkeypatch.setattr(shared_rate_limit, "_post", fail)
    with pytest.raises(SharedRateLimitUnavailable):
        run_allow(shared_settings)


@pytest.mark.parametrize(
    ("retry_after", "expected"), [(0.2, 1), (59.1, 60), (99999, 3600)]
)
def test_retry_after_is_clamped(shared_settings, monkeypatch, retry_after, expected) -> None:
    monkeypatch.setattr(
        shared_rate_limit,
        "_post",
        lambda request, timeout: {"allowed": False, "retry_after": retry_after},
    )
    assert run_allow(shared_settings) == (False, expected)


def test_identity_is_sent_only_as_keyed_hash(shared_settings, monkeypatch) -> None:
    sent: list[bytes] = []

    def capture(request, timeout):
        sent.append(request.data)
        return {"allowed": True, "retry_after": 60}

    monkeypatch.setattr(shared_rate_limit, "_post", capture)
    run_allow(shared_settings)
    assert b"127.0.0.1" not in sent[0]
    assert b"p_key_hash" in sent[0]


def test_hs256_sign_in_fails_closed_when_limiter_is_down(shared_settings, monkeypatch) -> None:
    async def unavailable(**kwargs):
        raise SharedRateLimitUnavailable

    monkeypatch.setattr(auth, "allow_request", unavailable)
    request = SimpleNamespace(
        client=SimpleNamespace(host="127.0.0.1"),
        app=SimpleNamespace(
            state=SimpleNamespace(
                settings=shared_settings, auth_server_limiter=InProcessRateLimiter(limit=5)
            )
        ),
    )
    token = jwt.encode({"sub": "x"}, "legacy-secret-" * 4, algorithm="HS256")
    credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)
    with pytest.raises(HTTPException) as caught:
        asyncio.run(auth.require_supabase_user(request, credentials))
    assert caught.value.status_code == 503


def test_missing_bearer_token_is_401() -> None:
    with pytest.raises(HTTPException) as caught:
        asyncio.run(auth.require_supabase_user(SimpleNamespace(), None))
    assert caught.value.status_code == 401


@pytest.mark.parametrize("name", ["SCAMSHIELD_ENV", "SCAMSHIELD_ENVIRONMENT"])
def test_production_mode_reads_the_documented_variable(monkeypatch, name: str) -> None:
    # The docs and .env.example use SCAMSHIELD_ENV; it was silently ignored before.
    monkeypatch.setenv(name, "production")
    assert Settings(_env_file=None).environment == "production"


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ('["https://scamshield.example"]', ["https://scamshield.example"]),
        ("https://scamshield.example/", ["https://scamshield.example"]),
        (
            "https://a.example, https://b.example",
            ["https://a.example", "https://b.example"],
        ),
        ('"https://scamshield.example"', ["https://scamshield.example"]),
    ],
)
def test_cors_origins_accepts_json_or_plain_urls(monkeypatch, raw: str, expected) -> None:
    # A plain URL in SCAMSHIELD_CORS_ORIGINS used to crash the API at startup.
    monkeypatch.setenv("SCAMSHIELD_CORS_ORIGINS", raw)
    assert Settings(_env_file=None).cors_origins == expected


def test_cors_origins_rejects_broken_json(monkeypatch) -> None:
    monkeypatch.setenv("SCAMSHIELD_CORS_ORIGINS", '["https://a.example"')
    with pytest.raises(ValueError, match="SCAMSHIELD_CORS_ORIGINS"):
        Settings(_env_file=None)
