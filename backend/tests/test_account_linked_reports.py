"""RW-06 account-linked reports. Store and auth calls are replaced; all data is synthetic."""

import asyncio
from datetime import date
from types import SimpleNamespace
from uuid import UUID

import pytest
from fastapi import HTTPException, Response
from fastapi.security import HTTPAuthorizationCredentials

from app.api.v1.routes import radar
from app.core.auth import SupabasePrincipal
from app.schemas.radar import ReportCreate

USER = UUID("70000000-0000-4000-8000-00000000000a")
GOOD = HTTPAuthorizationCredentials(scheme="Bearer", credentials="good-token")
FORGED = HTTPAuthorizationCredentials(scheme="Bearer", credentials="forged")


def report(**overrides: object) -> ReportCreate:
    return ReportCreate.model_validate({
        "category": "delivery_fee",
        "encounter_channel": "sms",
        "occurred_on": date(2026, 1, 10).isoformat(),
        "language": "en",
        "retention_acknowledged": True,
        **overrides,
    })


@pytest.fixture
def env(make_settings, monkeypatch):
    settings = make_settings(
        SCAMSHIELD_RADAR_INTAKE_ENABLED=True,
        SUPABASE_URL="http://supabase.test",
        SUPABASE_SERVICE_ROLE_KEY="service-role-test",
        SUPABASE_PUBLISHABLE_KEY="publishable-test",
        SCAMSHIELD_RETENTION_JOB_TOKEN="t" * 40,
    )
    calls: dict[str, object] = {"username": "reporter_a"}

    async def allow(**kwargs):
        return True, 0

    async def submit(report, settings, evidence_png=None, reporter_user_id=None):
        calls["reporter_user_id"] = reporter_user_id
        return "71000000-0000-4000-8000-00000000000a"

    async def verify(request, credentials):
        if credentials is None:
            raise HTTPException(status_code=401, detail="authentication_required")
        if credentials.credentials != "good-token":
            raise HTTPException(status_code=401, detail="invalid_access_token")
        return SupabasePrincipal(USER, {})

    async def username(user_id, settings):
        calls["profile_lookup"] = user_id
        return calls["username"]

    monkeypatch.setattr(radar, "allow_request", allow)
    monkeypatch.setattr(radar, "submit_report", submit)
    monkeypatch.setattr(radar, "require_supabase_user", verify)
    monkeypatch.setattr(radar, "get_profile_username", username)
    request = SimpleNamespace(
        client=SimpleNamespace(host="127.0.0.1"),
        app=SimpleNamespace(state=SimpleNamespace(settings=settings, report_limiter=None)),
    )
    return SimpleNamespace(request=request, calls=calls)


def create(env, body: ReportCreate, credentials=None):
    return asyncio.run(radar.create_report(body, env.request, Response(), credentials))


def test_reports_stay_anonymous_by_default(env) -> None:
    receipt = create(env, report(), GOOD)
    assert receipt.account_linked is False
    assert env.calls["reporter_user_id"] is None
    assert "profile_lookup" not in env.calls  # a token sent without the choice is ignored


@pytest.mark.parametrize("credentials", [None, FORGED])
def test_linking_needs_a_valid_token(env, credentials) -> None:
    with pytest.raises(HTTPException) as caught:
        create(env, report(account_link=True), credentials)
    assert caught.value.status_code == 401
    assert "reporter_user_id" not in env.calls


def test_linking_needs_a_username(env) -> None:
    env.calls["username"] = None
    with pytest.raises(HTTPException) as caught:
        create(env, report(account_link=True), GOOD)
    assert caught.value.status_code == 409
    assert caught.value.detail == "report_account_link_needs_username"
    assert "reporter_user_id" not in env.calls


def test_explicit_link_with_valid_token_links_the_report(env) -> None:
    receipt = create(env, report(account_link=True), GOOD)
    assert receipt.account_linked is True
    assert env.calls["reporter_user_id"] == USER


def test_my_reports_returns_plain_statuses_only(env, monkeypatch) -> None:
    seen: dict[str, str] = {}

    async def rows(token, settings):
        seen["token"] = token
        base = {"category": "prize", "created_at": "2026-12-01T10:00:00Z",
                "delete_at": "2027-03-01T10:00:00Z"}
        return [
            {**base, "id": "72000000-0000-4000-8000-00000000000a", "status": "triage"},
            {**base, "id": "72000000-0000-4000-8000-00000000000b", "status": "published"},
            {**base, "id": "72000000-0000-4000-8000-00000000000c", "status": "rejected"},
            {**base, "id": "72000000-0000-4000-8000-00000000000d", "status": "submitted"},
            {**base, "id": "72000000-0000-4000-8000-00000000000e", "status": "unknown_state"},
        ]

    monkeypatch.setattr(radar, "list_reporter_reports", rows)
    response = Response()
    result = asyncio.run(
        radar.get_my_reports(env.request, response, SupabasePrincipal(USER, {}), GOOD)
    )
    assert response.headers["cache-control"] == "no-store"
    assert seen["token"] == "good-token"  # read as the user, so RLS applies
    assert [item.status for item in result.reports] == [
        "in_review", "included_in_alert", "closed", "received",
    ]
    assert set(result.reports[0].model_dump()) == {
        "id", "category", "status", "submitted_at", "delete_at",
    }


def test_account_link_defaults_off() -> None:
    assert report().account_link is False
