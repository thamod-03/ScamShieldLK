import asyncio
import time
from types import SimpleNamespace
from uuid import UUID

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from jwt import PyJWKClientConnectionError, PyJWKClientError

from app.core import auth
from app.core.auth import AuthRejected, AuthUnavailable

SUPABASE_URL = "https://project.example.test"
ISSUER = f"{SUPABASE_URL}/auth/v1"
USER_ID = "00000000-0000-4000-8000-000000000001"
PRIVATE_KEY = ec.generate_private_key(ec.SECP256R1())
OTHER_KEY = ec.generate_private_key(ec.SECP256R1())


def claims(**overrides: object) -> dict[str, object]:
    now = int(time.time())
    values: dict[str, object] = {
        "sub": USER_ID,
        "iss": ISSUER,
        "aud": "authenticated",
        "role": "authenticated",
        "iat": now,
        "exp": now + 300,
        "app_metadata": {"provider": "email"},
    }
    values.update(overrides)
    return {key: value for key, value in values.items() if value is not None}


def es256(payload: dict[str, object], key=PRIVATE_KEY) -> str:
    return jwt.encode(payload, key, algorithm="ES256")


@pytest.fixture
def settings(make_settings):
    return make_settings(SUPABASE_URL=SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY="publishable")


@pytest.fixture
def jwks(monkeypatch):
    """Serve the test public key instead of fetching JWKS over the network."""
    state = {"key": SimpleNamespace(algorithm_name="ES256", key=PRIVATE_KEY.public_key())}

    class FakeClient:
        def get_signing_key_from_jwt(self, token: str):
            error = state.get("error")
            if error:
                raise error
            return state["key"]

    monkeypatch.setattr(auth, "_jwks_client", lambda url, timeout: FakeClient())
    return state


def test_valid_es256_token_is_accepted(settings, jwks) -> None:
    principal = auth._verify_token_sync(es256(claims()), settings)
    assert principal.user_id == UUID(USER_ID)
    assert principal.app_metadata == {"provider": "email"}


@pytest.mark.parametrize(
    "payload",
    [
        claims(exp=int(time.time()) - 60),
        claims(aud="anon"),
        claims(iss="https://attacker.example.test/auth/v1"),
        claims(role="anon"),
        claims(role="service_role"),
        claims(sub="not-a-uuid"),
        claims(sub=None),
    ],
    ids=["expired", "audience", "issuer", "anon-role", "service-role", "bad-sub", "no-sub"],
)
def test_invalid_claims_are_rejected(settings, jwks, payload) -> None:
    with pytest.raises(AuthRejected):
        auth._verify_token_sync(es256(payload), settings)


def test_token_signed_by_another_key_is_rejected(settings, jwks) -> None:
    with pytest.raises(AuthRejected):
        auth._verify_token_sync(es256(claims(), key=OTHER_KEY), settings)


def test_key_algorithm_mismatch_is_rejected(settings, jwks) -> None:
    jwks["key"] = SimpleNamespace(algorithm_name="RS256", key=PRIVATE_KEY.public_key())
    with pytest.raises(AuthRejected):
        auth._verify_token_sync(es256(claims()), settings)


def test_unsigned_and_unsupported_algorithms_are_rejected(settings, jwks) -> None:
    unsigned = jwt.encode(claims(), key=None, algorithm="none")
    hs512 = jwt.encode(claims(), "x" * 64, algorithm="HS512")
    for token in (unsigned, hs512, "not-a-jwt"):
        with pytest.raises(AuthRejected):
            auth._verify_token_sync(token, settings)


def test_oversized_token_is_rejected(settings, jwks) -> None:
    with pytest.raises(AuthRejected):
        auth._verify_token_sync("a" * 9000, settings)


def test_missing_supabase_url_rejects(make_settings, jwks) -> None:
    with pytest.raises(AuthRejected):
        auth._verify_token_sync(es256(claims()), make_settings())


def test_jwks_outage_is_unavailable_not_granted(settings, jwks) -> None:
    jwks["error"] = PyJWKClientConnectionError("down")
    with pytest.raises(AuthUnavailable):
        auth._verify_token_sync(es256(claims()), settings)


def test_unknown_signing_key_is_rejected(settings, jwks) -> None:
    jwks["error"] = PyJWKClientError("no matching key")
    with pytest.raises(AuthRejected):
        auth._verify_token_sync(es256(claims()), settings)


def hs256(payload: dict[str, object]) -> str:
    return jwt.encode(payload, "legacy-secret-" * 4, algorithm="HS256")


def test_hs256_token_is_confirmed_with_auth_server(settings, monkeypatch) -> None:
    monkeypatch.setattr(
        auth, "_fetch_hs256_user", lambda token, s: {"id": USER_ID, "app_metadata": {"x": 1}}
    )
    principal = auth._verify_token_sync(hs256(claims()), settings)
    assert principal.user_id == UUID(USER_ID)
    # Metadata comes from the auth server, not from the unverified token.
    assert principal.app_metadata == {"x": 1}


def test_hs256_user_mismatch_is_rejected(settings, monkeypatch) -> None:
    other = "00000000-0000-4000-8000-000000000002"
    monkeypatch.setattr(auth, "_fetch_hs256_user", lambda token, s: {"id": other})
    with pytest.raises(AuthRejected):
        auth._verify_token_sync(hs256(claims()), settings)


def test_hs256_expired_token_is_rejected_before_network(settings, monkeypatch) -> None:
    def fail(*args: object) -> None:
        raise AssertionError("auth server must not be called")

    monkeypatch.setattr(auth, "_fetch_hs256_user", fail)
    with pytest.raises(AuthRejected):
        auth._verify_token_sync(hs256(claims(exp=int(time.time()) - 60)), settings)


def test_unexpected_failure_becomes_unavailable(settings, monkeypatch) -> None:
    def boom(token: str, s: object) -> None:
        raise RuntimeError("parser crashed")

    monkeypatch.setattr(auth, "_verify_token_sync", boom)
    with pytest.raises(AuthUnavailable):
        asyncio.run(auth.verify_access_token("token", settings))
