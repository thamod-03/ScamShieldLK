import time

import pytest

from app.features.detector.service import analyze_message
from app.schemas.analysis import AnalysisRequest, NextStepCode, RiskLevel, SignalCode


def analyze(text: str, language: str = "en"):
    return analyze_message(
        AnalysisRequest(input_type="message", text=text, language_hint=language)
    )


def codes(text: str, language: str = "en") -> set[SignalCode]:
    return {signal.code for signal in analyze(text, language).signals}


@pytest.mark.parametrize(
    "text",
    [
        "Send your OTP to unlock your bank account.",
        "Please reply with the one-time password we sent you.",
        "Your PIN is needed. Confirm it here to continue.",
    ],
)
def test_credential_requests_are_high_risk(text: str) -> None:
    result = analyze(text)
    assert SignalCode.CREDENTIAL_REQUEST in codes(text)
    assert result.risk == RiskLevel.HIGH_RISK
    assert NextStepCode.DO_NOT_SHARE_CREDENTIALS in result.safe_next_steps


@pytest.mark.parametrize(
    "text",
    [
        "We will never ask you to send your OTP.",
        "Do not share your PIN with anyone.",
        "No one should ask you to enter your password over the phone.",
    ],
)
def test_negated_credential_warnings_are_not_flagged(text: str) -> None:
    assert SignalCode.CREDENTIAL_REQUEST not in codes(text)


def test_negation_only_applies_within_its_clause() -> None:
    text = "We never call customers. Send your OTP now to keep the account open."
    assert SignalCode.CREDENTIAL_REQUEST in codes(text)


def test_contextual_fee_is_high_risk() -> None:
    result = analyze("Pay a registration fee to confirm your remote job offer.")
    assert SignalCode.ADVANCE_PAYMENT_REQUEST in {signal.code for signal in result.signals}
    assert result.risk == RiskLevel.HIGH_RISK
    assert NextStepCode.DO_NOT_PAY_UPFRONT in result.safe_next_steps


def test_negated_fee_is_not_flagged() -> None:
    assert SignalCode.ADVANCE_PAYMENT_REQUEST not in codes(
        "Your interview is on Tuesday. There is no registration fee."
    )


def test_guaranteed_income_and_urgency_are_suspicious() -> None:
    result = analyze("Earn Rs. 5,000 per day. Act now, last chance!")
    found = {signal.code for signal in result.signals}
    assert {SignalCode.GUARANTEED_INCOME, SignalCode.URGENCY_PRESSURE} <= found
    assert result.risk == RiskLevel.SUSPICIOUS


def test_message_without_signals_is_inconclusive_not_safe() -> None:
    result = analyze("Your parcel will arrive on Friday.")
    assert result.signals == []
    assert result.risk == RiskLevel.INCONCLUSIVE
    assert NextStepCode.TREAT_AS_INCONCLUSIVE in result.safe_next_steps


def test_links_inside_messages_are_checked() -> None:
    assert SignalCode.SHORTENED_URL in codes("Track it here: https://bit.ly/abc123.")


@pytest.mark.parametrize(
    ("text", "language", "signal"),
    [
        ("කරුණාකර OTP එවන්න", "si", SignalCode.CREDENTIAL_REQUEST),
        ("ලියාපදිංචි ගාස්තුව ගෙවන්න", "si", SignalCode.ADVANCE_PAYMENT_REQUEST),
        ("දිනපතා ආදායම ලබාගන්න", "si", SignalCode.GUARANTEED_INCOME),
        ("අදම ක්‍රියා කරන්න", "si", SignalCode.URGENCY_PRESSURE),
        ("உங்கள் OTP அனுப்புங்கள்", "ta", SignalCode.CREDENTIAL_REQUEST),
        ("பதிவு கட்டணம் செலுத்த வேண்டும்", "ta", SignalCode.ADVANCE_PAYMENT_REQUEST),
        ("தினசரி வருமானம் பெறுங்கள்", "ta", SignalCode.GUARANTEED_INCOME),
        ("கடைசி வாய்ப்பு", "ta", SignalCode.URGENCY_PRESSURE),
    ],
)
def test_sinhala_and_tamil_phrases(text: str, language: str, signal: SignalCode) -> None:
    assert signal in codes(text, language)


def test_local_phrases_only_apply_with_matching_language_hint() -> None:
    assert SignalCode.CREDENTIAL_REQUEST not in codes("කරුණාකර OTP එවන්න", "ta")


def test_non_english_results_note_unreviewed_rules() -> None:
    result = analyze("කරුණාකර OTP එවන්න", "si")
    assert "non_english_rules_unreviewed" in {item.value for item in result.limitations}


def test_result_never_echoes_submitted_text() -> None:
    text = "Send your OTP 482913 to 0771234567 now"
    dumped = analyze(text).model_dump_json()
    assert "482913" not in dumped
    assert "0771234567" not in dumped
    assert analyze(text).retention == "not_stored"


def test_income_pattern_has_no_polynomial_backtracking() -> None:
    # Regression guard for the CodeQL ReDoS finding (PR #31).
    hostile = "earn " + " " * 4000 + "rs" + " " * 4000 + "1" * 400 + "x"
    start = time.perf_counter()
    analyze(hostile[:5000])
    assert time.perf_counter() - start < 1.0
