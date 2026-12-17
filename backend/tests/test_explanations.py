"""Optional Groq explanations. The provider call is stubbed; nothing leaves the machine."""

import asyncio
import json

import pytest

from app.core import groq
from app.features.explanations import groq as explanations
from app.schemas.analysis import RiskLevel, SignalCode

SIGNALS = [SignalCode.ADVANCE_PAYMENT_REQUEST, SignalCode.URGENCY_PRESSURE]


def _reply(content: dict) -> bytes:
    return json.dumps({"choices": [{"message": {"content": json.dumps(content)}}]}).encode()


def _good_answer() -> dict:
    return {
        "summary": "Two common warning signs were found.",
        "signal_explanations": [
            {"code": "advance_payment_request", "explanation": "It asks for a payment first."},
            {"code": "urgency_pressure", "explanation": "It pushes you to act quickly."},
        ],
    }


def _explain(monkeypatch, make_settings, answer: dict, **settings: object):
    sent: list = []

    def fake_post(request, _timeout):
        sent.append(request)
        return _reply(answer)

    monkeypatch.setattr(explanations, "_post_json", fake_post)
    config = make_settings(GROQ_API_KEY="test-key", SCAMSHIELD_LLM_ENABLED=True, **settings)
    result = asyncio.run(
        explanations.explain_signals(
            risk=RiskLevel.SUSPICIOUS, signals=SIGNALS, language="si", settings=config
        )
    )
    return result, sent


def test_only_risk_codes_and_language_are_sent(monkeypatch, make_settings) -> None:
    result, sent = _explain(monkeypatch, make_settings, _good_answer())
    assert result is not None
    payload = json.loads(sent[0].data)
    user_turn = json.loads(payload["messages"][1]["content"])
    assert user_turn == {
        "risk": "suspicious",
        "signals": ["advance_payment_request", "urgency_pressure"],
        "language": "si",
    }


def test_requests_carry_a_user_agent(monkeypatch, make_settings) -> None:
    # Without it Cloudflare in front of Groq answers 403 "error code: 1010".
    _result, sent = _explain(monkeypatch, make_settings, _good_answer())
    assert sent[0].get_header("User-agent") == groq.USER_AGENT


@pytest.mark.parametrize(
    ("model", "has_reasoning_options"),
    [("openai/gpt-oss-120b", True), ("llama-3.3-70b-versatile", False)],
)
def test_reasoning_is_kept_short_only_for_gpt_oss(
    monkeypatch, make_settings, model: str, has_reasoning_options: bool
) -> None:
    _result, sent = _explain(monkeypatch, make_settings, _good_answer(), GROQ_MODEL=model)
    payload = json.loads(sent[0].data)
    assert ("reasoning_effort" in payload) is has_reasoning_options
    assert payload["max_completion_tokens"] >= 1_000


def test_an_answer_cut_off_before_every_code_is_discarded(monkeypatch, make_settings) -> None:
    answer = _good_answer()
    answer["signal_explanations"] = answer["signal_explanations"][:1]
    result, _sent = _explain(monkeypatch, make_settings, answer)
    assert result is None


@pytest.mark.parametrize("unsafe", ["Call 077 123 4567 now.", "Visit https://example.test"])
def test_answers_with_numbers_or_links_are_discarded(
    monkeypatch, make_settings, unsafe: str
) -> None:
    answer = _good_answer()
    answer["summary"] = unsafe
    result, _sent = _explain(monkeypatch, make_settings, answer)
    assert result is None


def test_nothing_is_sent_when_disabled(monkeypatch, make_settings) -> None:
    called: list = []
    monkeypatch.setattr(explanations, "_post_json", lambda *args: called.append(args))
    result = asyncio.run(
        explanations.explain_signals(
            risk=RiskLevel.SUSPICIOUS,
            signals=SIGNALS,
            language="en",
            settings=make_settings(GROQ_API_KEY="test-key", SCAMSHIELD_LLM_ENABLED=False),
        )
    )
    assert result is None
    assert called == []
