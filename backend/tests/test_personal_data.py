from datetime import UTC, date, datetime, timedelta
from uuid import uuid4

import pytest

from app.features.assistant.groq import redact_question
from app.features.radar.duplicates import _description_tokens, find_possible_duplicate_pairs
from app.schemas.moderation import ModerationReport


@pytest.mark.parametrize(
    ("question", "secret"),
    [
        ("My OTP is 482913, what now?", "482913"),
        ("The password: Hunter2!x was typed in", "Hunter2!x"),
        ("pin = 4321", "4321"),
        ("Contact me at person@example.test", "person@example.test"),
        ("They called from 077 123 4567", "077 123 4567"),
        ("Card 4111 1111 1111 1111 was used", "4111 1111 1111 1111"),
    ],
)
def test_question_redaction_removes_personal_values(question: str, secret: str) -> None:
    assert secret not in redact_question(question)


def test_redaction_keeps_short_numbers_and_question_meaning() -> None:
    redacted = redact_question("I paid Rs 500 two days ago. What should I do?")
    assert redacted == "I paid Rs 500 two days ago. What should I do?"


def test_duplicate_tokens_drop_contact_details() -> None:
    tokens = _description_tokens(
        "Call 0771234567 or mail person@example.test via https://example.test/x ref 123456"
    )
    assert not {"0771234567", "person", "example", "123456"} & tokens


def moderation_report(description: str, **overrides: object) -> ModerationReport:
    values: dict[str, object] = {
        "id": uuid4(),
        "category": "delivery_fee",
        "encounter_channel": "sms",
        "district": "colombo",
        "occurred_on": date(2026, 1, 10),
        "language": "en",
        "description": description,
        "follow_up_consent": False,
        "follow_up_email": None,
        "status": "submitted",
        "created_at": datetime.now(UTC),
        "delete_at": datetime.now(UTC) + timedelta(days=90),
    }
    values.update(overrides)
    return ModerationReport.model_validate(values)


TEXT = "fictional courier message asked for a small redelivery fee by card link"


def test_close_wording_is_suggested_as_duplicate() -> None:
    first = moderation_report(TEXT)
    second = moderation_report(TEXT + " today")
    assert find_possible_duplicate_pairs([first, second]) == [(first, second)]


@pytest.mark.parametrize(
    "overrides",
    [
        {"district": "kandy"},
        {"language": "si"},
        {"occurred_on": date(2026, 3, 1)},
        {"district": None},
    ],
)
def test_different_context_is_not_a_duplicate(overrides: dict[str, object]) -> None:
    first = moderation_report(TEXT)
    second = moderation_report(TEXT, **overrides)
    assert find_possible_duplicate_pairs([first, second]) == []
