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


@pytest.mark.parametrize(
    "text",
    [
        "Your parcel could not be delivered. Pay the redelivery fee at the link below.",
        "We tried to deliver your item. A re-delivery charge of Rs. 150 is due.",
        "Customs clearance fee required before your shipment can be released.",
        "Courier notice: settle the unpaid delivery fee to avoid return.",
        "Pay the small shipping fee to schedule your courier.",
        "A release fee must be paid for your package.",
    ],
)
def test_delivery_fee_requests_are_high_risk(text: str) -> None:
    result = analyze(text)
    assert SignalCode.ADVANCE_PAYMENT_REQUEST in {signal.code for signal in result.signals}
    assert result.risk == RiskLevel.HIGH_RISK
    assert NextStepCode.DO_NOT_PAY_UPFRONT in result.safe_next_steps


@pytest.mark.parametrize(
    "text",
    [
        "Order delivered. Delivery fee: Rs. 250 paid by card.",
        "Your receipt: shipping fee Rs. 300, total Rs. 2,450.",
        "There is no redelivery fee. Book a new slot in the official app.",
        "We will never ask you to pay a customs fee by text message.",
        "Your parcel will arrive on Friday.",
    ],
)
def test_ordinary_or_negated_delivery_fees_are_not_flagged(text: str) -> None:
    assert SignalCode.ADVANCE_PAYMENT_REQUEST not in codes(text)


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

def test_invisible_joiners_do_not_hide_tamil_phrases() -> None:
    # Tamil OCR and some keyboards add U+200C after a pulli; the phrase must still match.
    text = (
        "\u0b95\u0b9f\u0bcd\u0b9f\u0ba3\u0bae\u0bcd\u200c "
        "\u0b9a\u0bc6\u0bb2\u0bc1\u0ba4\u0bcd\u0ba4\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd\u200c."
    )
    assert SignalCode.ADVANCE_PAYMENT_REQUEST in codes(text, "ta")


def test_sinhala_zero_width_joiner_is_kept() -> None:
    # "අදම ක්‍රියා කරන්න" needs U+200D; removing it would break the urgency phrase.
    text = (
        "\u0d85\u0daf\u0db8 "
        "\u0d9a\u0dca\u200d\u0dbb\u0dd2\u0dba\u0dcf \u0d9a\u0dbb\u0db1\u0dca\u0db1."
    )
    assert SignalCode.URGENCY_PRESSURE in codes(text, "si")


# text-rules-v6: patterns the AI second opinion caught that v5 missed (all text synthetic).
@pytest.mark.parametrize(
    "text",
    [
        "Hi it's me, this is my new number. Please don't tell mum, send me some money today.",
        "I lost my phone so I'm using a friend's phone. Need money urgently, send immediately.",
        "Your bank account has been frozen. Chat with our officer on Telegram to restore it.",
        "Your account is suspended. Verify at https://restore-account.example/login",
        "Your SIM will be blocked today. Our agent will contact you on WhatsApp.",
    ],
)
def test_v6_lures_are_high_risk(text: str) -> None:
    assert analyze(text).risk is RiskLevel.HIGH_RISK


@pytest.mark.parametrize(
    ("text", "signal"),
    [
        ("Please keep this between us for now.", SignalCode.SECRECY_REQUEST),
        ("Do not tell anyone about this offer.", SignalCode.SECRECY_REQUEST),
        ("Let's continue this chat on WhatsApp.", SignalCode.PRIVATE_CHANNEL_REQUEST),
        ("Add me on Telegram for the job details.", SignalCode.PRIVATE_CHANNEL_REQUEST),
        ("Your card has been blocked.", SignalCode.ACCOUNT_THREAT),
        ("My phone was stolen, this is my new number. Transfer Rs 5000.",
         SignalCode.NEW_NUMBER_MONEY_REQUEST),
    ],
)
def test_v6_signals_alone_are_only_suspicious(text: str, signal: SignalCode) -> None:
    result = analyze(text)
    assert signal in {item.code for item in result.signals}
    if len(result.signals) == 1:
        assert result.risk is RiskLevel.SUSPICIOUS


@pytest.mark.parametrize(
    "text",
    [
        "Contact us on WhatsApp for store opening hours.",
        "This is my new number, save it. See you at the meeting.",
        "Your account will never be blocked for asking a question at the branch.",
        "Tell no lies.",
        "Send the money for the school trip to the class teacher by Friday.",
    ],
)
def test_v6_ordinary_messages_are_not_high_risk(text: str) -> None:
    assert analyze(text).risk is not RiskLevel.HIGH_RISK


def test_new_number_alone_or_money_alone_is_not_a_family_script() -> None:
    assert SignalCode.NEW_NUMBER_MONEY_REQUEST not in codes("This is my new number.")
    assert SignalCode.NEW_NUMBER_MONEY_REQUEST not in codes("Please send me some money.")


def test_v6_family_script_advises_not_paying() -> None:
    result = analyze("I lost my phone, this is my new number. Send me money now, don't tell dad.")
    assert NextStepCode.DO_NOT_PAY_UPFRONT in result.safe_next_steps
