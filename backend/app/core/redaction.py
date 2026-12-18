"""Best-effort removal of personal values before text leaves the API for a provider.

This is minimization, not anonymization: names and free-text details can remain, which is why
every caller needs explicit, per-request consent that says so.
"""

import re

_EMAIL = re.compile(r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.IGNORECASE)
_CREDENTIAL_VALUE = re.compile(
    r"\b(?:otp|one[- ]time code|pin|password|passcode|verification code|security code|cvv|cvc)"
    r"\b\s*(?:is|was|:|=)\s*[^\s,;.!?]+",
    re.IGNORECASE,
)
_DIGIT_SEQUENCE = re.compile(r"(?<!\d)(?:\+?\d[\d\s().-]{5,}\d)(?!\d)")
_URL = re.compile(
    r"\b(?:https?://|www\.)\S+"
    r"|\b(?:[a-z0-9-]+\.)+(?:com|net|org|info|xyz|top|lk|io|co|me|link|site|online|shop|app)"
    r"(?:/\S*)?",
    re.IGNORECASE,
)
_STANDALONE_CODE = re.compile(r"(?<![\w,.-])\d{4,6}(?![\w-]|[.,]\d)")
# Amounts stay: "Rs 2500" or "LKR 1500" is evidence, and a code rarely follows a currency word.
_CURRENCY_BEFORE = re.compile(r"(?:rs|lkr|usd|\$|රු|ரூ)\.?\s*$", re.IGNORECASE)


def _redact_long_number(match: re.Match[str]) -> str:
    digits = sum(character.isdigit() for character in match.group(0))
    return "[number removed]" if digits >= 7 else match.group(0)


def redact_personal_values(text: str) -> str:
    """Remove email addresses, credential values and phone/account-length numbers."""
    redacted = _EMAIL.sub("[email removed]", text)
    redacted = _CREDENTIAL_VALUE.sub("[credential removed]", redacted)
    return _DIGIT_SEQUENCE.sub(_redact_long_number, redacted)


def redact_submission(text: str) -> str:
    """Stricter pass for a whole submitted message: also links and short codes.

    Links are replaced because they can identify the recipient (tracking tokens) and the model
    is not asked to judge a URL; 4–6 digit runs are removed because they are often one-time codes.
    """
    redacted = redact_personal_values(text)
    redacted = _URL.sub("[link removed]", redacted)

    def redact_code(match: re.Match[str]) -> str:
        if _CURRENCY_BEFORE.search(redacted[max(0, match.start() - 6) : match.start()]):
            return match.group(0)
        return "[code removed]"

    return _STANDALONE_CODE.sub(redact_code, redacted)
