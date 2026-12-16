from datetime import date, timedelta
from uuid import uuid4

import pytest
from pydantic import ValidationError

from app.schemas.moderation import PublishAlertRequest
from app.schemas.radar import AlertFilters, ReportCreate


def report(**overrides: object) -> dict[str, object]:
    values: dict[str, object] = {
        "category": "delivery_fee",
        "encounter_channel": "sms",
        "district": "colombo",
        "occurred_on": date(2026, 1, 10).isoformat(),
        "language": "en",
        "description": "A fictional message asked for a small redelivery fee.",
        "retention_acknowledged": True,
    }
    values.update(overrides)
    return values


def test_minimal_report_is_valid() -> None:
    created = ReportCreate.model_validate(report())
    assert created.follow_up_consent is False


@pytest.mark.parametrize(
    "overrides",
    [
        {"retention_acknowledged": False},
        {"occurred_on": (date.today() + timedelta(days=3)).isoformat()},
        {"description": "x" * 1501},
        {"description": "bad\x00char"},
        {"follow_up_consent": True},
        {"follow_up_email": "person@example.test"},
        {"follow_up_consent": True, "follow_up_email": "not-an-email"},
        {"evidence_image_mime_type": "image/png"},
        {"evidence_image_base64": "aGVsbG8="},
        {"evidence_image_mime_type": "image/gif", "evidence_image_base64": "aGVsbG8="},
        {"district": "atlantis"},
        {"category": "unknown"},
        {"language": "fr"},
        {"reporter_name": "extra fields are refused"},
    ],
)
def test_invalid_reports_are_rejected(overrides: dict[str, object]) -> None:
    with pytest.raises(ValidationError):
        ReportCreate.model_validate(report(**overrides))


def test_follow_up_requires_both_consent_and_email() -> None:
    created = ReportCreate.model_validate(
        report(follow_up_consent=True, follow_up_email="  person@example.test ")
    )
    assert created.follow_up_email == "person@example.test"


def test_alert_filters_require_ordered_dates() -> None:
    with pytest.raises(ValidationError):
        AlertFilters(date_from=date(2026, 2, 1), date_to=date(2026, 1, 1))
    with pytest.raises(ValidationError):
        AlertFilters(limit=51)


def publication(**overrides: object) -> dict[str, object]:
    values: dict[str, object] = {
        "report_ids": [str(uuid4()) for _ in range(3)],
        "category": "delivery_fee",
        "district": "colombo",
        "first_seen": "2026-01-01",
        "last_seen": "2026-01-07",
        "language": "en",
        "public_summary": "Fictional summary of a redelivery fee pattern.",
        "reason": "summary_reviewed",
        "confirm_publication": True,
    }
    values.update(overrides)
    return values


def test_publication_request_is_valid() -> None:
    PublishAlertRequest.model_validate(publication())


@pytest.mark.parametrize(
    "overrides",
    [
        {"report_ids": [str(uuid4()) for _ in range(2)]},
        {"report_ids": [str(uuid4())] * 3},
        {"confirm_publication": False},
        {"last_seen": "2025-12-31"},
        {"public_summary": ""},
        {"public_summary": "x" * 501},
    ],
    ids=["too-few", "duplicate-ids", "unconfirmed", "dates", "empty", "too-long"],
)
def test_publication_preconditions(overrides: dict[str, object]) -> None:
    with pytest.raises(ValidationError):
        PublishAlertRequest.model_validate(publication(**overrides))


def test_link_duplicate_requires_explicit_confirmation() -> None:
    from app.schemas.moderation import LinkDuplicateRequest

    LinkDuplicateRequest(duplicate_of=uuid4(), confirm_link=True)
    with pytest.raises(ValidationError):
        LinkDuplicateRequest(duplicate_of=uuid4(), confirm_link=False)
    with pytest.raises(ValidationError):
        LinkDuplicateRequest.model_validate({"duplicate_of": str(uuid4())})
    with pytest.raises(ValidationError):
        LinkDuplicateRequest.model_validate(
            {"duplicate_of": str(uuid4()), "confirm_link": True, "note": "extra"}
        )


def test_single_report_approval_is_a_decision_not_a_publication() -> None:
    from app.schemas.moderation import ModerationDecision

    decision = ModerationDecision(action="approved_for_publication", reason="summary_reviewed")
    assert decision.action == "approved_for_publication"
    with pytest.raises(ValidationError):
        ModerationDecision(action="published", reason="summary_reviewed")


def test_public_district_counts_never_carry_small_numbers() -> None:
    from app.schemas.radar import DistrictCountList

    valid = DistrictCountList.model_validate(
        {"districts": [{"district": "galle", "report_count": 3}]}
    )
    assert valid.count_disclaimer == "community_submissions_not_verified_victims"
    with pytest.raises(ValidationError):
        DistrictCountList.model_validate({"districts": [{"district": "galle", "report_count": 2}]})
    with pytest.raises(ValidationError):
        DistrictCountList.model_validate(
            {"districts": [{"district": "atlantis", "report_count": 5}]}
        )


def test_moderator_patterns_need_three_current_reports() -> None:
    from app.schemas.moderation import PatternTrend

    PatternTrend(category="prize", district="kandy", current=3, previous=0, rising=True)
    with pytest.raises(ValidationError):
        PatternTrend(category="prize", district="kandy", current=2, previous=0, rising=True)
