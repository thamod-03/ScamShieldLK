"""Optional AI second opinion. The provider call is stubbed; nothing leaves the machine.

All messages are synthetic.
"""

import asyncio
import json
from types import SimpleNamespace

import pytest
from starlette.responses import Response

from app.api.v1.routes import analyses as analyses_route
from app.core.rate_limit import InProcessRateLimiter
from app.core.redaction import redact_submission
from app.features.explanations import second_opinion
from app.schemas.analysis import AnalysisRequest, RiskLevel

UNMATCHED = "Hello dear, I saw your profile and would love to share a wonderful opportunity."


def _reply(content: dict) -> bytes:
    return json.dumps({"choices": [{"message": {"content": json.dumps(content)}}]}).encode()


def _possible() -> dict:
    return {
        "assessment": "possible_scam_signs",
        "indicators": ["emotional_pressure", "secrecy_request"],
        "summary": "It asks you to keep a request secret and act today. Check with the person "
        "through a number you already know.",
    }


def _ask(monkeypatch, make_settings, answer: dict, text: str = UNMATCHED, **settings: object):
    sent: list = []

    def fake_post(request, _timeout):
        sent.append(request)
        return _reply(answer)

    monkeypatch.setattr(second_opinion, "_post_json", fake_post)
    config = make_settings(GROQ_API_KEY="test-key", SCAMSHIELD_LLM_ENABLED=True, **settings)
    result = asyncio.run(
        second_opinion.request_second_opinion(text=text, language="en", settings=config)
    )
    return result, sent


@pytest.mark.parametrize(
    ("text", "secret"),
    [
        ("Your code is 482913 do not share", "482913"),
        ("Call 077 123 4567 now", "077 123 4567"),
        ("Reply to helper@example.test", "helper@example.test"),
        ("Open https://parcel-help.example/track?id=abc", "parcel-help.example"),
        ("Visit www.prize-claim.example now", "prize-claim.example"),
        ("Go to claim-prize.lk/win", "claim-prize.lk"),
        ("OTP: 9921", "9921"),
        ("Card 4111 1111 1111 1111", "4111 1111 1111 1111"),
    ],
)
def test_submission_redaction_removes_contacts_links_and_codes(text: str, secret: str) -> None:
    assert secret not in redact_submission(text)


def test_submission_redaction_keeps_amounts() -> None:
    redacted = redact_submission("Pay Rs 2500 or LKR 1500 today")
    assert "Rs 2500" in redacted and "LKR 1500" in redacted


def test_only_redacted_text_and_language_are_sent(monkeypatch, make_settings) -> None:
    text = "Uncle here, new number 0771234567, send money to www.help.example code 5521"
    result, sent = _ask(monkeypatch, make_settings, _possible(), text=text)
    assert result is not None
    user_turn = json.loads(json.loads(sent[0].data)["messages"][1]["content"])
    assert set(user_turn) == {"language", "message"}
    for secret in ("0771234567", "help.example", "5521"):
        assert secret not in user_turn["message"]
    assert "[number removed]" in user_turn["message"]


def test_long_messages_are_trimmed_before_sending(monkeypatch, make_settings) -> None:
    _result, sent = _ask(monkeypatch, make_settings, _possible(), text="word " * 900)
    user_turn = json.loads(json.loads(sent[0].data)["messages"][1]["content"])
    assert len(user_turn["message"]) <= second_opinion.MAX_SENT_CHARACTERS


def test_disabled_without_key_or_flag(monkeypatch, make_settings) -> None:
    monkeypatch.setattr(second_opinion, "_post_json", lambda *_: pytest.fail("no call expected"))
    for config in (
        make_settings(SCAMSHIELD_LLM_ENABLED=True),
        make_settings(GROQ_API_KEY="test-key", SCAMSHIELD_LLM_ENABLED=False),
    ):
        assert asyncio.run(
            second_opinion.request_second_opinion(text=UNMATCHED, language="en", settings=config)
        ) is None


@pytest.mark.parametrize(
    "answer",
    [
        {"assessment": "possible_scam_signs", "indicators": [], "summary": "Some signs."},
        {"assessment": "no_clear_signs", "indicators": ["impersonation"], "summary": "None."},
        {"assessment": "no_clear_signs", "indicators": [], "summary": "This message is safe."},
        {"assessment": "unsure", "indicators": [], "summary": "It is not a scam."},
        {"assessment": "possible_scam_signs", "indicators": ["impersonation"],
         "summary": "Call 011 234 5678 to check."},
        {"assessment": "unsure", "indicators": [], "summary": "See https://example.test"},
        {"assessment": "certain_scam", "indicators": [], "summary": "Scam."},
    ],
)
def test_inconsistent_or_unsafe_answers_are_discarded(monkeypatch, make_settings, answer) -> None:
    result, _sent = _ask(monkeypatch, make_settings, answer)
    assert result is None


def test_provider_errors_fall_back_to_rules_only(monkeypatch, make_settings) -> None:
    def failing_post(_request, _timeout):
        raise TimeoutError

    monkeypatch.setattr(second_opinion, "_post_json", failing_post)
    config = make_settings(GROQ_API_KEY="test-key", SCAMSHIELD_LLM_ENABLED=True)
    assert asyncio.run(
        second_opinion.request_second_opinion(text=UNMATCHED, language="en", settings=config)
    ) is None


def _route_request(make_settings):
    settings = make_settings(GROQ_API_KEY="test-key", SCAMSHIELD_LLM_ENABLED=True)
    return SimpleNamespace(
        client=SimpleNamespace(host="127.0.0.1"),
        app=SimpleNamespace(
            state=SimpleNamespace(settings=settings, llm_limiter=InProcessRateLimiter(10))
        ),
    )


def _analyse(monkeypatch, make_settings, text: str, consent: bool):
    calls: list[str] = []

    async def fake_second_opinion(*, text, language, settings):
        calls.append(text)
        return second_opinion.AiSecondOpinion.model_validate(_possible())

    monkeypatch.setattr(analyses_route, "request_second_opinion", fake_second_opinion)
    body = AnalysisRequest(input_type="message", text=text, second_opinion_consent=consent)
    result = asyncio.run(
        analyses_route.create_analysis(body, Response(), _route_request(make_settings))
    )
    return result, calls


def test_route_adds_second_opinion_only_with_consent(monkeypatch, make_settings) -> None:
    result, calls = _analyse(monkeypatch, make_settings, UNMATCHED, consent=False)
    assert calls == [] and result.second_opinion is None

    result, calls = _analyse(monkeypatch, make_settings, UNMATCHED, consent=True)
    assert len(calls) == 1
    assert result.second_opinion is not None
    # The rules result is untouched by the model's view.
    assert result.risk is RiskLevel.INCONCLUSIVE
    assert result.signals == []


def test_route_uses_a_scope_the_shared_limiter_accepts(monkeypatch, make_settings) -> None:
    # The DB function rejects unknown scopes, which silently disabled the feature once.
    scopes: list[str] = []

    async def fake_allow(**kwargs):
        scopes.append(kwargs["scope"])
        return True, 60

    monkeypatch.setattr(analyses_route, "allow_request", fake_allow)
    _analyse(monkeypatch, make_settings, UNMATCHED, consent=True)
    assert scopes == ["analysis_llm"]


def test_route_skips_second_opinion_when_rules_matched(monkeypatch, make_settings) -> None:
    matched = "URGENT: share your OTP now to keep your bank account open"
    result, calls = _analyse(monkeypatch, make_settings, matched, consent=True)
    assert result.signals
    assert calls == [] and result.second_opinion is None
