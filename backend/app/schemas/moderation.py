from datetime import date, datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator

from app.schemas.radar import ScamCategory, SriLankaDistrict

ReportStatus = Literal[
    "submitted",
    "triage",
    "needs_redaction",
    "duplicate_candidate",
    "approved_for_publication",
]
ModerationAction = Literal[
    "triage", "needs_redaction", "duplicate_candidate", "rejected", "approved_for_publication"
]
ModerationReason = Literal[
    "routine_triage",
    "redaction_required",
    "possible_duplicate",
    "submission_policy",
    "summary_reviewed",
    "duplicate_reviewed_distinct",
]


class ModerationReport(BaseModel):
    id: UUID
    category: ScamCategory
    encounter_channel: str
    district: SriLankaDistrict | None
    occurred_on: date
    language: Literal["en", "si", "ta"]
    description: str | None
    follow_up_consent: bool
    follow_up_email: str | None
    status: ReportStatus
    created_at: datetime
    delete_at: datetime
    possible_duplicate_ids: list[UUID] = Field(default_factory=list, max_length=50)
    evidence_available: bool = False
    # Set only when the reporter chose to link the report to their account (RW-06).
    reporter_username: str | None = None


class ModerationEvidenceAccess(BaseModel):
    signed_url: str


class ModerationQueue(BaseModel):
    reports: list[ModerationReport]
    count: int


class ModerationDecision(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    action: ModerationAction
    reason: ModerationReason


class ModerationDecisionReceipt(BaseModel):
    report_id: UUID
    status: str


class LinkDuplicateRequest(BaseModel):
    """Close a report as a confirmed repeat of another so it can never add to a public count."""

    model_config = ConfigDict(extra="forbid")

    duplicate_of: UUID
    confirm_link: Literal[True]


class LinkDuplicateReceipt(BaseModel):
    report_id: UUID
    duplicate_of: UUID
    status: Literal["rejected"]


class PublishAlertRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    report_ids: Annotated[list[UUID], Field(min_length=3, max_length=50)]
    category: ScamCategory
    district: SriLankaDistrict | None = None
    first_seen: date
    last_seen: date
    language: Literal["en", "si", "ta"]
    public_summary: Annotated[str, StringConstraints(min_length=1, max_length=500)]
    reason: ModerationReason
    confirm_publication: Literal[True]

    @model_validator(mode="after")
    def validate_publication(self) -> "PublishAlertRequest":
        if len(set(self.report_ids)) != len(self.report_ids):
            raise ValueError("report_ids must be unique")
        if self.last_seen < self.first_seen:
            raise ValueError("last_seen must not precede first_seen")
        return self


class PublishAlertReceipt(BaseModel):
    alert_id: UUID
    report_count: Annotated[int, Field(ge=3, le=50)]
    status: Literal["published"]


AlertChangeAction = Literal["correct_summary", "withdraw"]
AlertChangeReason = Literal[
    "verified_correction",
    "privacy_concern",
    "outdated_information",
    "other_policy",
]


class ModerationAlert(BaseModel):
    id: UUID
    category: ScamCategory
    district: SriLankaDistrict | None
    first_seen: date
    last_seen: date
    report_count: Annotated[int, Field(ge=3, le=50)]
    public_summary: Annotated[str, StringConstraints(min_length=1, max_length=500)]
    language: Literal["en", "si", "ta"]
    last_reviewed_at: datetime


class ModerationAlertList(BaseModel):
    alerts: list[ModerationAlert]
    count: int


class ModerationAuditEvent(BaseModel):
    kind: Literal["report", "alert"]
    target_id: UUID
    moderator_id: UUID
    action: Literal[
        "triage", "needs_redaction", "duplicate_candidate", "rejected", "published",
        "approved_for_publication", "linked_duplicate", "correct_summary", "withdraw",
    ]
    reason: Literal[
        "routine_triage", "redaction_required", "possible_duplicate", "submission_policy",
        "summary_reviewed", "duplicate_reviewed_distinct", "duplicate_confirmed",
        "verified_correction",
        "privacy_concern", "outdated_information",
        "other_policy",
    ]
    from_status: str
    to_status: str
    created_at: datetime


class ModerationAuditList(BaseModel):
    events: list[ModerationAuditEvent]
    count: int


class ModerationStatusCount(BaseModel):
    status: Literal[
        "submitted", "triage", "needs_redaction", "duplicate_candidate",
        "approved_for_publication", "rejected", "published",
    ]
    count: Annotated[int, Field(ge=0)]


class ModerationCategoryCount(BaseModel):
    category: ScamCategory
    count: Annotated[int, Field(ge=0)]


class ModerationDailyCount(BaseModel):
    day: date
    count: Annotated[int, Field(ge=0)]


class ModerationAnalytics(BaseModel):
    generated_at: datetime
    report_count: Annotated[int, Field(ge=0)]
    status_counts: list[ModerationStatusCount]
    category_counts: list[ModerationCategoryCount]
    daily_counts: Annotated[list[ModerationDailyCount], Field(max_length=14)]


class ManageAlertRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    action: AlertChangeAction
    reason: AlertChangeReason
    expected_last_reviewed_at: datetime
    public_summary: Annotated[str, StringConstraints(max_length=500)] | None = None
    confirm_change: Literal[True]

    @model_validator(mode="after")
    def validate_change(self) -> "ManageAlertRequest":
        if self.action == "correct_summary":
            if not self.public_summary or not self.public_summary.strip():
                raise ValueError("a corrected public summary is required")
        elif self.public_summary is not None:
            raise ValueError("withdrawal does not accept a public summary")
        return self


class ManageAlertReceipt(BaseModel):
    alert_id: UUID
    action: AlertChangeAction
    status: Literal["published", "withdrawn"]


class CategoryTrend(BaseModel):
    category: ScamCategory
    current: Annotated[int, Field(ge=0)]
    previous: Annotated[int, Field(ge=0)]
    rising: bool


class PatternTrend(BaseModel):
    category: ScamCategory
    district: SriLankaDistrict
    current: Annotated[int, Field(ge=3)]
    previous: Annotated[int, Field(ge=0)]
    rising: bool


class ModerationTrends(BaseModel):
    """Last 14 Sri Lanka days against the 14 before; aggregate counts only."""

    generated_at: datetime
    window_days: Literal[14]
    current_from: date
    previous_from: date
    categories: Annotated[list[CategoryTrend], Field(max_length=7)]
    patterns: Annotated[list[PatternTrend], Field(max_length=10)]
