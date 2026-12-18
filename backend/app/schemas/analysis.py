import ipaddress
import re
from enum import StrEnum
from typing import Annotated, Literal
from urllib.parse import urlsplit

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator


class RiskLevel(StrEnum):
    HIGH_RISK = "high_risk"
    SUSPICIOUS = "suspicious"
    LOW_RISK = "low_risk"
    INCONCLUSIVE = "inconclusive"


class SignalCode(StrEnum):
    CREDENTIAL_REQUEST = "credential_request"
    ADVANCE_PAYMENT_REQUEST = "advance_payment_request"
    GUARANTEED_INCOME = "guaranteed_income"
    URGENCY_PRESSURE = "urgency_pressure"
    SHORTENED_URL = "shortened_url"
    PLAIN_HTTP_URL = "plain_http_url"
    PUNYCODE_HOST = "punycode_host"
    IP_LITERAL_HOST = "ip_literal_host"
    URL_EMBEDDED_CREDENTIALS = "url_embedded_credentials"
    SECRECY_REQUEST = "secrecy_request"
    PRIVATE_CHANNEL_REQUEST = "private_channel_request"
    ACCOUNT_THREAT = "account_threat"
    NEW_NUMBER_MONEY_REQUEST = "new_number_money_request"


class NextStepCode(StrEnum):
    DO_NOT_SHARE_CREDENTIALS = "do_not_share_credentials"
    DO_NOT_PAY_UPFRONT = "do_not_pay_upfront"
    VERIFY_INDEPENDENTLY = "verify_independently"
    CONTACT_BANK_IF_SHARED = "contact_bank_if_shared"
    TREAT_AS_INCONCLUSIVE = "treat_as_inconclusive"


class LimitationCode(StrEnum):
    RULES_ARE_NOT_PROOF = "rules_are_not_proof"
    NO_LIVE_REPUTATION_CHECK = "no_live_reputation_check"
    NO_ML_CLASSIFIER = "no_ml_classifier"
    NON_ENGLISH_RULES_UNREVIEWED = "non_english_rules_unreviewed"
    OCR_QUALITY_UNVALIDATED = "ocr_quality_unvalidated"
    OCR_TEXT_TRUNCATED = "ocr_text_truncated"
    OCR_ENGINE_UNAVAILABLE = "ocr_engine_unavailable"
    OCR_LANGUAGE_UNSUPPORTED = "ocr_language_unsupported"
    OCR_NO_TEXT_EXTRACTED = "ocr_no_text_extracted"


class AnalysisRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    input_type: Literal["message"]
    text: Annotated[str, StringConstraints(min_length=1, max_length=5000)]
    language_hint: Literal["en", "si", "ta"] = "en"
    explanation_consent: bool = False
    # Separate, stronger consent: a redacted copy of the message text goes to the provider.
    second_opinion_consent: bool = False


class UrlAnalysisRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    input_type: Literal["url"]
    url: Annotated[str, StringConstraints(min_length=1, max_length=2048)]
    language_hint: Literal["en", "si", "ta"] = "en"
    explanation_consent: bool = False

    @field_validator("url")
    @classmethod
    def require_supported_url(cls, value: str) -> str:
        if any(character.isspace() or ord(character) < 32 for character in value):
            raise ValueError("unsupported URL")
        candidate = value if "://" in value else f"https://{value}"
        try:
            parsed = urlsplit(candidate)
            host = parsed.hostname
            _ = parsed.port
        except ValueError as error:
            raise ValueError("unsupported URL") from error
        if parsed.scheme.casefold() not in {"http", "https"} or not host:
            raise ValueError("unsupported URL")
        try:
            ipaddress.ip_address(host)
        except ValueError:
            try:
                ascii_host = host.encode("idna").decode("ascii")
            except UnicodeError as error:
                raise ValueError("unsupported URL") from error
            labels = ascii_host.rstrip(".").split(".")
            if not all(
                len(label) <= 63
                and re.fullmatch(r"[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?", label)
                for label in labels
            ):
                raise ValueError("unsupported URL") from None
        return value


class AnalysisSignal(BaseModel):
    code: SignalCode


class SignalExplanation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    code: SignalCode
    explanation: Annotated[str, StringConstraints(min_length=1, max_length=300)]


class GeneratedExplanation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    summary: Annotated[str, StringConstraints(min_length=1, max_length=400)]
    signal_explanations: Annotated[list[SignalExplanation], Field(max_length=len(SignalCode))]


class SecondOpinionAssessment(StrEnum):
    POSSIBLE_SCAM_SIGNS = "possible_scam_signs"
    NO_CLEAR_SIGNS = "no_clear_signs"
    UNSURE = "unsure"


class SecondOpinionIndicator(StrEnum):
    IMPERSONATION = "impersonation"
    UNEXPECTED_PRIZE_OR_REFUND = "unexpected_prize_or_refund"
    PAYMENT_OR_FEE_REQUEST = "payment_or_fee_request"
    PERSONAL_DETAILS_REQUEST = "personal_details_request"
    URGENCY_OR_THREAT = "urgency_or_threat"
    TOO_GOOD_TO_BE_TRUE = "too_good_to_be_true"
    LINK_OR_APP_INSTALL = "link_or_app_install"
    MOVE_TO_PRIVATE_CHAT = "move_to_private_chat"
    EMOTIONAL_PRESSURE = "emotional_pressure"
    SECRECY_REQUEST = "secrecy_request"


class AiSecondOpinion(BaseModel):
    """Advisory model view used only when the rules matched nothing. Never sets `risk`."""

    model_config = ConfigDict(extra="forbid")

    assessment: SecondOpinionAssessment
    indicators: Annotated[list[SecondOpinionIndicator], Field(max_length=10)]
    summary: Annotated[str, StringConstraints(min_length=1, max_length=400)]


class AnalysisResponse(BaseModel):
    risk: RiskLevel
    signals: list[AnalysisSignal]
    safe_next_steps: list[NextStepCode]
    limitations: list[LimitationCode]
    rules_version: str = Field(min_length=1)
    retention: Literal["not_stored"] = "not_stored"
    explanation: GeneratedExplanation | None = None
    second_opinion: AiSecondOpinion | None = None


class ImageAnalysisResponse(BaseModel):
    ocr_status: Literal["completed", "unreadable", "unsupported_language", "unavailable"]
    analysis: AnalysisResponse


class AnalysisCapabilities(BaseModel):
    llm_explanations_available: bool
    llm_second_opinion_available: bool = False
    # Off in production until OCR quality is validated (RW-10); the UI then hides Screenshot.
    screenshot_ocr_available: bool = False
