from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, StringConstraints, model_validator

SourceIdentifier = Annotated[
    str,
    StringConstraints(min_length=1, max_length=80, pattern=r"^[A-Za-z0-9_-]+$"),
]
ReviewAction = Literal["approve", "reject", "revoke"]
ReviewReason = Literal[
    "content_verified",
    "unverified_or_out_of_scope",
    "outdated_or_changed",
]


class AssistantSourceChunkInput(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    section_title: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    excerpt: Annotated[str, StringConstraints(min_length=1, max_length=2500)]


class AssistantSourceProposalRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    source_id: SourceIdentifier
    publisher: Annotated[str, StringConstraints(min_length=1, max_length=160)]
    title: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    canonical_url: HttpUrl
    language: Literal["en", "si", "ta"]
    publication_date: date | None = None
    chunks: Annotated[list[AssistantSourceChunkInput], Field(min_length=1, max_length=30)]

    @model_validator(mode="after")
    def require_https(self) -> "AssistantSourceProposalRequest":
        if self.canonical_url.scheme != "https":
            raise ValueError("source URL must use HTTPS")
        return self


class AssistantSourceReviewDecision(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    action: ReviewAction
    reason: ReviewReason
    review_due_on: date | None = None
    confirm_review: Literal[True]

    @model_validator(mode="after")
    def validate_decision(self) -> "AssistantSourceReviewDecision":
        if self.action == "approve":
            if self.reason != "content_verified" or self.review_due_on is None:
                raise ValueError("approval requires verified content and a review due date")
        elif self.action == "reject":
            if self.reason != "unverified_or_out_of_scope" or self.review_due_on is not None:
                raise ValueError("rejection requires its fixed reason and no review due date")
        elif (
            self.reason not in {"unverified_or_out_of_scope", "outdated_or_changed"}
            or self.review_due_on is not None
        ):
            raise ValueError("revocation requires a fixed reason and no review due date")
        return self


class AssistantSourceChunk(BaseModel):
    chunk_index: Annotated[int, Field(ge=0, le=29)]
    section_title: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    excerpt: Annotated[str, StringConstraints(min_length=1, max_length=2500)]


class AssistantSourceReviewRecord(BaseModel):
    source_id: SourceIdentifier
    publisher: Annotated[str, StringConstraints(min_length=1, max_length=160)]
    title: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    canonical_url: HttpUrl
    language: Literal["en", "si", "ta"]
    publication_date: date | None
    status: Literal["proposed", "approved", "revoked"]
    reviewed_at: datetime | None
    reviewer_id: str | None
    review_due_on: date | None
    submitted_by: str | None
    created_at: datetime
    chunks: list[AssistantSourceChunk] = Field(max_length=30)


class AssistantSourceReviewQueue(BaseModel):
    sources: list[AssistantSourceReviewRecord]
    count: int


class AssistantSourceProposalReceipt(BaseModel):
    source_id: SourceIdentifier
    status: Literal["proposed"]


class AssistantSourceReviewReceipt(BaseModel):
    source_id: SourceIdentifier
    action: ReviewAction
    status: Literal["approved", "revoked"]
