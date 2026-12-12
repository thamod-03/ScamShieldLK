import ipaddress
import re
from urllib.parse import urlsplit

from app.schemas.analysis import (
    AnalysisRequest,
    AnalysisResponse,
    AnalysisSignal,
    LimitationCode,
    NextStepCode,
    RiskLevel,
    SignalCode,
    UrlAnalysisRequest,
)

RULES_VERSION = "text-rules-v1"

_CREDENTIAL_REQUESTS = (
    re.compile(
        r"\b(?:send|share|provide|reply with|enter|confirm|tell me|give me)\b"
        r".{0,40}\b(?:otp|one[- ]time (?:password|passcode)|pin|password|passcode|banking code)\b",
        re.IGNORECASE,
    ),
    re.compile(
        r"\b(?:otp|one[- ]time (?:password|passcode)|pin|password|passcode|banking code)\b"
        r".{0,40}\b(?:send|share|provide|reply|enter|confirm)\b",
        re.IGNORECASE,
    ),
)
_SUSPICIOUS_PAYMENT = re.compile(
    r"\b(?:registration fee|processing fee|advance fee|security deposit|"
    r"pay to (?:claim|release|secure|receive)|fee to (?:claim|release|secure|receive)|"
    r"pay (?:a |the )?fee|send a deposit)\b",
    re.IGNORECASE,
)
_PAYMENT_CONTEXT = re.compile(
    r"\b(?:job|employment|prize|claim|parcel|package|release|withdraw|wallet|account)\b",
    re.IGNORECASE,
)
_GUARANTEED_INCOME = re.compile(
    (
        r"\b(?:guaranteed (?:income|profit|return)|daily income|"
        # The currency and its trailing spaces form one optional group so no two
        # whitespace runs are adjacent (avoids polynomial backtracking).
        r"earn\s+(?:(?:rs\.?|lkr)\s*)?[\d,]+\s+per day)\b"
    ),
    re.IGNORECASE,
)
_URGENCY = re.compile(
    r"\b(?:act now|today only|immediately|within \d+ hours?|last chance|urgent action)\b",
    re.IGNORECASE,
)
_URL = re.compile(r"(?i)(?:https?://|www\.)[^\s<>]+")
_NEGATION = re.compile(
    r"\b(?:never|do not|don.t|dont|no one should|without|not required|not needed)\b",
    re.IGNORECASE,
)
_CLAUSE_BOUNDARY = re.compile(r"[.!?;\n]")
_SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "shorturl.at", "is.gd", "cutt.ly"}

_SI_CREDENTIAL_REQUESTS = ("otp එවන්න", "otp ලබා දෙන්න", "pin අංකය එවන්න", "මුරපදය ලබා දෙන්න")
_TA_CREDENTIAL_REQUESTS = (
    "otp அனுப்புங்கள்",
    "otp வழங்கவும்",
    "pin எண்ணை அனுப்புங்கள்",
    "கடவுச்சொல்லை வழங்கவும்",
)
_SI_PAYMENT = ("ලියාපදිංචි ගාස්තුව", "ගාස්තුව ගෙවන්න", "මුදල් තැන්පත් කරන්න", "පෙර ගෙවීම")
_TA_PAYMENT = ("பதிவு கட்டணம்", "கட்டணம் செலுத்துங்கள்", "பணத்தை அனுப்புங்கள்", "முன்பணம்")
_SI_INCOME = ("දිනකට රු.", "දිනපතා ආදායම", "සහතික කළ ලාභය")
_TA_INCOME = ("நாளுக்கு ரூ.", "தினசரி வருமானம்", "உத்தரவாத லாபம்")
_SI_URGENCY = ("අදම ක්‍රියා කරන්න", "වහාම ක්‍රියා කරන්න", "අවසාන අවස්ථාව")
_TA_URGENCY = ("இன்றே செயல்படுங்கள்", "உடனே செயல்படுங்கள்", "கடைசி வாய்ப்பு")



def _has_unnegated_match(patterns: tuple[re.Pattern[str], ...], text: str) -> bool:
    for pattern in patterns:
        for match in pattern.finditer(text):
            clause_start = 0
            for boundary in _CLAUSE_BOUNDARY.finditer(text, 0, match.start()):
                clause_start = boundary.end()
            if _NEGATION.search(text[clause_start : match.start()]) is None:
                return True
    return False

def analyze_message(request: AnalysisRequest) -> AnalysisResponse:
    """Return advisory rule indicators without retaining or echoing submitted text."""
    text = request.text
    folded = text.casefold()
    signals: set[SignalCode] = set()

    if _has_unnegated_match(_CREDENTIAL_REQUESTS, text):
        signals.add(SignalCode.CREDENTIAL_REQUEST)
    elif request.language_hint == "si" and any(term in folded for term in _SI_CREDENTIAL_REQUESTS):
        signals.add(SignalCode.CREDENTIAL_REQUEST)
    elif request.language_hint == "ta" and any(term in folded for term in _TA_CREDENTIAL_REQUESTS):
        signals.add(SignalCode.CREDENTIAL_REQUEST)

    if _has_unnegated_match((_SUSPICIOUS_PAYMENT,), text):
        signals.add(SignalCode.ADVANCE_PAYMENT_REQUEST)
    elif request.language_hint == "si" and any(term in folded for term in _SI_PAYMENT):
        signals.add(SignalCode.ADVANCE_PAYMENT_REQUEST)
    elif request.language_hint == "ta" and any(term in folded for term in _TA_PAYMENT):
        signals.add(SignalCode.ADVANCE_PAYMENT_REQUEST)

    if _GUARANTEED_INCOME.search(text):
        signals.add(SignalCode.GUARANTEED_INCOME)
    elif request.language_hint == "si" and any(term in folded for term in _SI_INCOME):
        signals.add(SignalCode.GUARANTEED_INCOME)
    elif request.language_hint == "ta" and any(term in folded for term in _TA_INCOME):
        signals.add(SignalCode.GUARANTEED_INCOME)

    if _URGENCY.search(text):
        signals.add(SignalCode.URGENCY_PRESSURE)
    elif request.language_hint == "si" and any(term in folded for term in _SI_URGENCY):
        signals.add(SignalCode.URGENCY_PRESSURE)
    elif request.language_hint == "ta" and any(term in folded for term in _TA_URGENCY):
        signals.add(SignalCode.URGENCY_PRESSURE)

    for match in _URL.finditer(text):
        raw_url = match.group(0).rstrip(".,);!?'\"")
        candidate = raw_url if "://" in raw_url else f"https://{raw_url}"
        try:
            parsed = urlsplit(candidate)
            host = (parsed.hostname or "").casefold()
        except ValueError:
            continue
        if not host:
            continue
        if parsed.scheme == "http":
            signals.add(SignalCode.PLAIN_HTTP_URL)
        if host in _SHORTENERS:
            signals.add(SignalCode.SHORTENED_URL)
        if "xn--" in host:
            signals.add(SignalCode.PUNYCODE_HOST)
        try:
            ipaddress.ip_address(host)
        except ValueError:
            pass
        else:
            signals.add(SignalCode.IP_LITERAL_HOST)
        if parsed.username is not None or parsed.password is not None:
            signals.add(SignalCode.URL_EMBEDDED_CREDENTIALS)

    has_credential_request = SignalCode.CREDENTIAL_REQUEST in signals
    has_contextual_fee = (
        SignalCode.ADVANCE_PAYMENT_REQUEST in signals and _PAYMENT_CONTEXT.search(text) is not None
    )
    if has_credential_request or has_contextual_fee:
        risk = RiskLevel.HIGH_RISK
    elif signals:
        risk = RiskLevel.SUSPICIOUS
    else:
        risk = RiskLevel.INCONCLUSIVE

    next_steps = {NextStepCode.VERIFY_INDEPENDENTLY}
    if SignalCode.CREDENTIAL_REQUEST in signals:
        next_steps.update(
            {NextStepCode.DO_NOT_SHARE_CREDENTIALS, NextStepCode.CONTACT_BANK_IF_SHARED}
        )
    if SignalCode.ADVANCE_PAYMENT_REQUEST in signals:
        next_steps.add(NextStepCode.DO_NOT_PAY_UPFRONT)
    if not signals:
        next_steps.add(NextStepCode.TREAT_AS_INCONCLUSIVE)

    limitations = {
        LimitationCode.RULES_ARE_NOT_PROOF,
        LimitationCode.NO_LIVE_REPUTATION_CHECK,
        LimitationCode.NO_ML_CLASSIFIER,
    }
    if request.language_hint in {"si", "ta"}:
        limitations.add(LimitationCode.NON_ENGLISH_RULES_UNREVIEWED)

    return AnalysisResponse(
        risk=risk,
        signals=[
            AnalysisSignal(code=code)
            for code in sorted(signals, key=lambda item: item.value)
        ],
        safe_next_steps=sorted(next_steps, key=lambda item: item.value),
        limitations=sorted(limitations, key=lambda item: item.value),
        rules_version=RULES_VERSION,
        retention="not_stored",
    )


def analyze_url(request: UrlAnalysisRequest) -> AnalysisResponse:
    """Inspect URL structure only. Never resolve or fetch submitted addresses."""
    raw = request.url
    signals: set[SignalCode] = set()
    if any(character.isspace() or ord(character) < 32 for character in raw):
        return _url_inconclusive()

    candidate = raw if "://" in raw else f"https://{raw}"
    try:
        parsed = urlsplit(candidate)
        host = (parsed.hostname or "").casefold().rstrip(".")
        # Accessing .port also validates malformed port syntax.
        _ = parsed.port
    except ValueError:
        return _url_inconclusive()

    if parsed.scheme.casefold() not in {"http", "https"} or not host:
        return _url_inconclusive()
    if parsed.scheme.casefold() == "http":
        signals.add(SignalCode.PLAIN_HTTP_URL)
    try:
        ascii_host = host.encode("idna").decode("ascii").casefold()
    except UnicodeError:
        ascii_host = host
    if any(ascii_host == domain or ascii_host.endswith(f".{domain}") for domain in _SHORTENERS):
        signals.add(SignalCode.SHORTENED_URL)
    if "xn--" in ascii_host:
        signals.add(SignalCode.PUNYCODE_HOST)
    try:
        ipaddress.ip_address(host)
    except ValueError:
        pass
    else:
        signals.add(SignalCode.IP_LITERAL_HOST)
    if parsed.username is not None or parsed.password is not None:
        signals.add(SignalCode.URL_EMBEDDED_CREDENTIALS)

    if SignalCode.URL_EMBEDDED_CREDENTIALS in signals:
        risk = RiskLevel.HIGH_RISK
    elif signals:
        risk = RiskLevel.SUSPICIOUS
    else:
        risk = RiskLevel.INCONCLUSIVE
    next_steps = {NextStepCode.VERIFY_INDEPENDENTLY}
    if SignalCode.URL_EMBEDDED_CREDENTIALS in signals:
        next_steps.add(NextStepCode.DO_NOT_SHARE_CREDENTIALS)
    if not signals:
        next_steps.add(NextStepCode.TREAT_AS_INCONCLUSIVE)
    return AnalysisResponse(
        risk=risk,
        signals=[
            AnalysisSignal(code=code)
            for code in sorted(signals, key=lambda item: item.value)
        ],
        safe_next_steps=sorted(next_steps, key=lambda item: item.value),
        limitations=sorted({
            LimitationCode.RULES_ARE_NOT_PROOF,
            LimitationCode.NO_LIVE_REPUTATION_CHECK,
            LimitationCode.NO_ML_CLASSIFIER,
        }, key=lambda item: item.value),
        rules_version="url-rules-v1",
        retention="not_stored",
    )


def _url_inconclusive() -> AnalysisResponse:
    return AnalysisResponse(
        risk=RiskLevel.INCONCLUSIVE,
        signals=[],
        safe_next_steps=[NextStepCode.TREAT_AS_INCONCLUSIVE, NextStepCode.VERIFY_INDEPENDENTLY],
        limitations=sorted({
            LimitationCode.RULES_ARE_NOT_PROOF,
            LimitationCode.NO_LIVE_REPUTATION_CHECK,
            LimitationCode.NO_ML_CLASSIFIER,
        }, key=lambda item: item.value),
        rules_version="url-rules-v1",
        retention="not_stored",
    )
