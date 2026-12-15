import time

import pytest
from pydantic import ValidationError

from app.features.assistant.urgent import detect_urgent_intents
from app.schemas.assistant import AssistantUrgentCheckResponse


@pytest.mark.parametrize(
    ("question", "expected"),
    [
        ("I already shared my OTP with a caller from the bank.", ["credentials_shared"]),
        ("Oh no, I gave him the verification code", ["credentials_shared"]),
        ("He asked for my OTP and I gave it to him", ["credentials_shared"]),
        ("My PIN was shared with someone on WhatsApp", ["credentials_shared"]),
        ("I typed my banking password into a link from an SMS", ["credentials_shared"]),
        ("I paid a registration fee for a job", ["money_sent"]),
        ("We transferred Rs. 25,000 to claim a prize", ["money_sent"]),
        ("I already paid. Now they want more.", ["money_sent"]),
        ("Money was deducted from my account after the call", ["money_sent"]),
        (
            "The caller made me install AnyDesk and I entered my card number",
            ["credentials_shared", "remote_access_given"],
        ),
        (
            "I downloaded an APK they sent and then sent money",
            ["remote_access_given", "money_sent"],
        ),
        ("I was sharing my screen with the 'bank officer'", ["remote_access_given"]),
        ("මම OTP එක දුන්නා", ["credentials_shared"]),
        ("ඊයේ සල්ලි යැව්වා. දැන් මොකද කරන්නේ?", ["money_sent"]),
        ("நான் OTP கொடுத்தேன்", ["credentials_shared"]),
        ("நேற்று பணம் அனுப்பினேன்", ["money_sent"]),
        ("otp eka dunna, mokada karanna one", ["credentials_shared"]),
    ],
)
def test_urgent_questions(question: str, expected: list[str]) -> None:
    assert detect_urgent_intents(question) == expected


@pytest.mark.parametrize(
    "question",
    [
        "Someone asked for my OTP. What should I do?",
        "How do I check if a bank SMS is real?",
        "I did not share my OTP, but they keep calling",
        "I haven't paid anything yet. Should I pay the fee?",
        "I never sent money to them",
        "They want me to send money for a parcel",
        "Should I install AnyDesk like the caller said?",
        "I clicked a suspicious link. What should I do now?",
    ],
)
def test_non_urgent_questions(question: str) -> None:
    assert detect_urgent_intents(question) == []


def test_hidden_characters_do_not_bypass_rules() -> None:
    assert detect_urgent_intents("I shared my O​TP") == ["credentials_shared"]


def test_long_input_is_fast() -> None:
    start = time.perf_counter()
    detect_urgent_intents("shared " + "a " * 20000 + "otp")
    assert time.perf_counter() - start < 1.0


def test_response_must_agree_with_intents() -> None:
    with pytest.raises(ValidationError):
        AssistantUrgentCheckResponse(urgent=True, intents=[], rules_version="urgent-v1")
