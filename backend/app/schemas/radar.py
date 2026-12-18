import re
from datetime import date, datetime, timedelta, timezone
from enum import StrEnum
from typing import Annotated, Literal
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    StringConstraints,
    field_validator,
    model_validator,
)


class ScamCategory(StrEnum):
    BANK_IMPERSONATION = "bank_impersonation"
    FAKE_JOB = "fake_job"
    INVESTMENT = "investment"
    DELIVERY_FEE = "delivery_fee"
    PRIZE = "prize"
    PHISHING = "phishing"
    OTHER = "other"


class EncounterChannel(StrEnum):
    SMS = "sms"
    PHONE_CALL = "phone_call"
    MESSAGING_APP = "messaging_app"
    SOCIAL_MEDIA = "social_media"
    EMAIL = "email"
    WEBSITE = "website"
    OTHER = "other"


class SriLankaDistrict(StrEnum):
    AMPARA = "ampara"
    ANURADHAPURA = "anuradhapura"
    BADULLA = "badulla"
    BATTICALOA = "batticaloa"
    COLOMBO = "colombo"
    GALLE = "galle"
    GAMPAHA = "gampaha"
    HAMBANTOTA = "hambantota"
    JAFFNA = "jaffna"
    KALUTARA = "kalutara"
    KANDY = "kandy"
    KEGALLE = "kegalle"
    KILINOCHCHI = "kilinochchi"
    KURUNEGALA = "kurunegala"
    MANNAR = "mannar"
    MATALE = "matale"
    MATARA = "matara"
    MONARAGALA = "monaragala"
    MULLAITIVU = "mullaitivu"
    NUWARA_ELIYA = "nuwara_eliya"
    POLONNARUWA = "polonnaruwa"
    PUTTALAM = "puttalam"
    RATNAPURA = "ratnapura"
    TRINCOMALEE = "trincomalee"
    VAVUNIYA = "vavuniya"


class ReportCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    category: ScamCategory
    encounter_channel: EncounterChannel
    district: SriLankaDistrict | None = None
    occurred_on: date
    language: Literal["en", "si", "ta"]
    description: Annotated[str, StringConstraints(max_length=1500)] = ""
    follow_up_consent: bool = False
    follow_up_email: Annotated[str, StringConstraints(max_length=254)] | None = None
    evidence_image_mime_type: Literal["image/jpeg", "image/png", "image/webp"] | None = None
    evidence_image_base64: Annotated[str, StringConstraints(max_length=6_990_508)] | None = None
    retention_acknowledged: Literal[True]
    # Explicit choice to link the report to the signed-in account (RW-06). Needs a valid
    # bearer token and a username; anonymous reporting stays the default.
    account_link: bool = False

    @field_validator("description")
    @classmethod
    def reject_control_characters(cls, value: str) -> str:
        if any(ord(character) < 32 and character not in "\n\r\t" for character in value):
            raise ValueError("description contains unsupported characters")
        return value

    @field_validator("follow_up_email")
    @classmethod
    def validate_follow_up_email(cls, value: str | None) -> str | None:
        if value is not None:
            value = value.strip()
            if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value):
                raise ValueError("invalid follow-up email")
        return value

    @model_validator(mode="after")
    def validate_consent_and_date(self) -> "ReportCreate":
        if self.follow_up_consent != bool(self.follow_up_email):
            raise ValueError("follow-up consent and email must be provided together")
        if bool(self.evidence_image_mime_type) != bool(self.evidence_image_base64):
            raise ValueError("evidence image type and content must be provided together")
        sri_lanka_time = timezone(timedelta(hours=5, minutes=30))
        if self.occurred_on > datetime.now(sri_lanka_time).date():
            raise ValueError("occurrence date cannot be in the future")
        return self


class ReportReceipt(BaseModel):
    report_id: str
    status: Literal["submitted"]
    private_data_retention_days: Literal[90]
    evidence_received: bool
    account_linked: bool = False


ReporterStatus = Literal["received", "in_review", "included_in_alert", "closed"]


class MyReport(BaseModel):
    """Status of one of the signed-in reporter's linked reports. Never includes content."""

    id: UUID
    category: ScamCategory
    status: ReporterStatus
    submitted_at: datetime
    delete_at: datetime


class MyReportList(BaseModel):
    reports: list[MyReport]


class ReportIntakeAvailability(BaseModel):
    intake_enabled: bool


class AlertFilters(BaseModel):
    category: ScamCategory | None = None
    district: SriLankaDistrict | None = None
    language: Literal["en", "si", "ta"] | None = None
    date_from: date | None = None
    date_to: date | None = None
    limit: Annotated[int, Field(ge=1, le=50)] = 20

    @model_validator(mode="after")
    def ordered_dates(self) -> "AlertFilters":
        if self.date_from and self.date_to and self.date_from > self.date_to:
            raise ValueError("date_from must not be after date_to")
        return self


class PublicAlert(BaseModel):
    id: str
    category: ScamCategory
    district: SriLankaDistrict | None = None
    first_seen: date
    last_seen: date
    report_count: Annotated[int, Field(ge=3)]
    summary: Annotated[str, StringConstraints(min_length=1, max_length=500)]
    language: Literal["en", "si", "ta"]
    last_reviewed_at: datetime


class AlertList(BaseModel):
    alerts: list[PublicAlert]
    count_disclaimer: Literal["community_submissions_not_verified_victims"] = (
        "community_submissions_not_verified_victims"
    )


class DistrictCount(BaseModel):
    district: SriLankaDistrict
    report_count: Annotated[int, Field(ge=3)]


class DistrictCountList(BaseModel):
    """Community-submission totals per district, from published alerts only (at least 3)."""

    districts: Annotated[list[DistrictCount], Field(max_length=25)]
    count_disclaimer: Literal["community_submissions_not_verified_victims"] = (
        "community_submissions_not_verified_victims"
    )
