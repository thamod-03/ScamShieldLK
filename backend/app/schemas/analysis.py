from enum import StrEnum
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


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


class AnalysisRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    input_type: Literal["message"]
    text: Annotated[str, StringConstraints(min_length=1, max_length=5000)]
    language_hint: Literal["en", "si", "ta"] = "en"


class AnalysisSignal(BaseModel):
    code: SignalCode


class AnalysisResponse(BaseModel):
    risk: RiskLevel
    signals: list[AnalysisSignal]
    safe_next_steps: list[NextStepCode]
    limitations: list[LimitationCode]
    rules_version: str = Field(min_length=1)
    retention: Literal["not_stored"] = "not_stored"
