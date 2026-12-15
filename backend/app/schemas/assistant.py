from datetime import datetime
from typing import Annotated, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    HttpUrl,
    StringConstraints,
    field_validator,
    model_validator,
)


class AssistantAvailability(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["source_review_pending", "provider_disabled", "ready"]
    answers_enabled: bool
    sources_available: int


class AssistantSourceSearchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    question: Annotated[str, StringConstraints(min_length=3, max_length=1500)]
    language: Literal["en", "si", "ta"]


class AssistantSourceCitation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source_id: Annotated[str, StringConstraints(min_length=1, max_length=80)]
    title: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    publisher: Annotated[str, StringConstraints(min_length=1, max_length=160)]
    canonical_url: HttpUrl
    section_title: Annotated[str, StringConstraints(min_length=1, max_length=200)]
    excerpt: Annotated[str, StringConstraints(min_length=1, max_length=2500)]
    language: Literal["en", "si", "ta"]
    reviewed_at: datetime

    @field_validator("canonical_url")
    @classmethod
    def require_https(cls, value: HttpUrl) -> HttpUrl:
        if value.scheme != "https":
            raise ValueError("source citation must use HTTPS")
        return value


class AssistantSourceSearchResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["sources_found", "abstained"]
    sources: list[AssistantSourceCitation] = Field(max_length=5)

    @model_validator(mode="after")
    def status_matches_sources(self):
        if (self.status == "sources_found") != bool(self.sources):
            raise ValueError("status must match whether sources were found")
        return self


class AssistantUrgentCheckRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    question: Annotated[str, StringConstraints(min_length=3, max_length=1500)]


class AssistantUrgentCheckResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    urgent: bool
    intents: list[Literal["credentials_shared", "remote_access_given", "money_sent"]] = Field(
        max_length=3,
    )
    rules_version: Literal["urgent-v1"]

    @model_validator(mode="after")
    def urgent_matches_intents(self) -> "AssistantUrgentCheckResponse":
        if self.urgent != bool(self.intents):
            raise ValueError("urgent must match whether intents were found")
        return self


class AssistantAnswerRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    question: Annotated[str, StringConstraints(min_length=3, max_length=1500)]
    language: Literal["en", "si", "ta"]
    provider_consent: Literal[True]


class GeneratedAssistantAnswer(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    abstain: bool
    answer: Annotated[str, StringConstraints(max_length=1200)]
    citation_ids: list[Annotated[str, StringConstraints(min_length=1, max_length=80)]] = Field(
        max_length=5,
    )

    @model_validator(mode="after")
    def validate_answer(self) -> "GeneratedAssistantAnswer":
        if self.abstain and (self.answer.strip() or self.citation_ids):
            raise ValueError("abstained output cannot include answer text or citations")
        if not self.abstain and (not self.answer.strip() or not self.citation_ids):
            raise ValueError("answers require text and source citations")
        return self


class AssistantAnswerResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["answered", "abstained"]
    answer: Annotated[str, StringConstraints(max_length=1200)] | None = None
    sources: list[AssistantSourceCitation] = Field(default_factory=list, max_length=5)

    @model_validator(mode="after")
    def status_matches_sources(self):
        if self.status == "answered":
            if not self.answer or not self.sources:
                raise ValueError("answered responses require text and citations")
        elif self.answer is not None or self.sources:
            raise ValueError("abstained responses cannot contain generated content")
        return self
