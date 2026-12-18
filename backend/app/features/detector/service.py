import ipaddress
import re
import unicodedata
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

RULES_VERSION = "text-rules-v6"

# Invisible characters that carry no meaning for these rules but split phrases: Tamil OCR and
# some keyboards put U+200C after a pulli. U+200D (ZWJ) is kept: Sinhala needs it (e.g. ක්‍රියා).
_INVISIBLE = dict.fromkeys(map(ord, "\u200b\u200c\u2060\ufeff"))


def normalize_text(text: str) -> str:
    """NFC-normalize and drop invisible joiners so equivalent spellings match the same rules."""
    return unicodedata.normalize("NFC", text).translate(_INVISIBLE)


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
    r"pay (?:a |the )?fee|send a deposit|"
    # Delivery-fee scams (RW-08). Fees that a genuine courier rarely asks for by message
    # match on their own; ordinary delivery or shipping fees match only when payment is
    # requested, so receipts that merely mention a fee are not flagged.
    r"re-?delivery (?:fees?|charges?)|customs (?:clearance |duty )?(?:fees?|charges?)|"
    r"clearance (?:fees?|charges?)|release (?:fees?|charges?)|"
    r"(?:unpaid|outstanding) (?:delivery|shipping|postage) (?:fees?|charges?)|"
    r"pay (?:a |the |your |this )?(?:small )?(?:delivery|shipping|postage|handling) "
    r"(?:fees?|charges?))\b",
    re.IGNORECASE,
)
_PAYMENT_CONTEXT = re.compile(
    r"\b(?:job|employment|prize|parcel|package|withdraw(?:al)?|"
    r"re-?delivery|courier|shipment|customs|"
    r"(?:pay|fee) to (?:claim|release))\b",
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
# text-rules-v6 (RW-08): patterns the AI second opinion caught that v5 missed. Each one alone is
# only "suspicious"; combinations that real courier, bank or family messages rarely use are high.
_SECRECY = re.compile(
    r"\b(?:keep (?:this|it) (?:a )?(?:secret|between us|private|confidential)|"
    r"(?:don.t|do not|dont) (?:tell|inform|let) (?:anyone|anybody|your (?:family|parents|husband|"
    r"wife|bank)|mum|mom|dad|amma|thaththa|the bank|the police)|"
    r"tell no one|between you and me)\b",
    re.IGNORECASE,
)
_MESSAGING_APP = r"(?:whats ?app|telegram|viber|signal|imo)"
_PRIVATE_CHANNEL = re.compile(
    r"\b(?:(?:chat|talk|speak) (?:with|to) (?:our|the|an?) (?:officer|agent|manager|representative|"
    r"advisor|customer care|support)[^.!?\n]{0,30}\bon " + _MESSAGING_APP + r"|"
    r"(?:continue|move|switch) (?:this |the |our )?(?:conversation |chat )?(?:to|on) "
    + _MESSAGING_APP + r"|"
    r"add (?:me|us|our (?:agent|officer)) on " + _MESSAGING_APP + r"|"
    r"(?:our|the|an?) (?:agent|officer) will (?:contact|call|message) you on " + _MESSAGING_APP
    + r")\b",
    re.IGNORECASE,
)
_ACCOUNT_THREAT = re.compile(
    r"\b(?:(?:bank |savings |your )?account|card|sim|number|wallet) (?:has been|have been|is|was|"
    r"will be) (?:temporarily |permanently )?(?:frozen|blocked|suspended|locked|deactivated|"
    r"disabled|closed|restricted)\b",
    re.IGNORECASE,
)
_NEW_NUMBER = re.compile(
    r"\b(?:(?:this is )?my new number|i (?:lost|broke|dropped) my phone|"
    r"(?:using|on) (?:a |my )?friend.?s (?:phone|number)|changed my number|"
    r"my (?:old )?phone (?:is|was) (?:broken|lost|stolen))\b",
    re.IGNORECASE,
)
_MONEY_REQUEST = re.compile(
    r"\b(?:(?:send|transfer|lend|deposit|give) (?:me |us )?(?:some |a little |the )?(?:money|cash|"
    r"funds)|need (?:some )?(?:money|cash)|(?:send|transfer) (?:me )?(?:rs\.?|lkr) ?[\d,]+|"
    r"(?:reload|top ?up) (?:card|for me))\b",
    re.IGNORECASE,
)
_URL = re.compile(r"(?i)(?:https?://|www\.)[^\s<>]+")
_NEGATION = re.compile(
    r"\b(?:never|do not|don.t|dont|no one should|without|not required|not needed)\b"
    r"|\bno\s+$",
    re.IGNORECASE,
)
_CLAUSE_BOUNDARY = re.compile(r"[.!?;\n]")
# Finer boundary for short requests: "don't tell mum, send money" must not negate "send money".
_PHRASE_BOUNDARY = re.compile(r"[.!?;,\n]")
_SHORTENERS = {
    "bit.ly",
    "buff.ly",
    "cutt.ly",
    "is.gd",
    "ow.ly",
    "shorturl.at",
    "t.co",
    "tinyurl.com",
}

_SI_CREDENTIAL_REQUESTS = ("otp එවන්න", "otp ලබා දෙන්න", "pin අංකය එවන්න", "මුරපදය ලබා දෙන්න")
_TA_CREDENTIAL_REQUESTS = (
    "otp அனுப்புங்கள்",
    "otp வழங்கவும்",
    "pin எண்ணை அனுப்புங்கள்",
    "கடவுச்சொல்லை வழங்கவும்",
)
_LOCAL_PAYMENT_TERMS = {
    "si": ("ලියාපදිංචි ගාස්තුව", "ගාස්තුව ගෙවන්න", "මුදල් තැන්පත් කරන්න", "පෙර ගෙවීම"),
    "ta": ("பதிவு கட்டணம்", "கட்டணம் செலுத்துங்கள்", "பணத்தை அனுப்புங்கள்", "முன்பணம்"),
}
_SI_INCOME = ("දිනකට රු.", "දිනපතා ආදායම", "සහතික කළ ලාභය")
_TA_INCOME = ("நாளுக்கு ரூ.", "தினசரி வருமானம்", "உத்தரவாத லாபம்")
_SI_URGENCY = ("අදම ක්‍රියා කරන්න", "වහාම ක්‍රියා කරන්න", "අවසාන අවස්ථාව")
_TA_URGENCY = ("இன்றே செயல்படுங்கள்", "உடனே செயல்படுங்கள்", "கடைசி வாய்ப்பு")


def _has_unnegated_match(
    patterns: tuple[re.Pattern[str], ...],
    text: str,
    boundary_pattern: re.Pattern[str] = _CLAUSE_BOUNDARY,
) -> bool:
    for pattern in patterns:
        for match in pattern.finditer(text):
            clause_start = 0
            for boundary in boundary_pattern.finditer(text, 0, match.start()):
                clause_start = boundary.end()
            if _NEGATION.search(text[clause_start : match.start()]) is None:
                return True
    return False


def analyze_message(request: AnalysisRequest) -> AnalysisResponse:
    """Return advisory rule indicators without retaining or echoing submitted text."""
    text = normalize_text(request.text)
    folded = text.casefold()
    signals: set[SignalCode] = set()

    if _has_unnegated_match(_CREDENTIAL_REQUESTS, text):
        signals.add(SignalCode.CREDENTIAL_REQUEST)
    elif request.language_hint == "si" and any(term in folded for term in _SI_CREDENTIAL_REQUESTS):
        signals.add(SignalCode.CREDENTIAL_REQUEST)
    elif request.language_hint == "ta" and any(term in folded for term in _TA_CREDENTIAL_REQUESTS):
        signals.add(SignalCode.CREDENTIAL_REQUEST)

    payment_terms = _LOCAL_PAYMENT_TERMS.get(request.language_hint, ())
    payment_clauses = [
        clause
        for clause in _CLAUSE_BOUNDARY.split(text)
        if _has_unnegated_match((_SUSPICIOUS_PAYMENT,), clause)
        or any(term in clause.casefold() for term in payment_terms)
    ]
    if payment_clauses:
        signals.add(SignalCode.ADVANCE_PAYMENT_REQUEST)

    if _has_unnegated_match((_GUARANTEED_INCOME,), text):
        signals.add(SignalCode.GUARANTEED_INCOME)
    elif request.language_hint == "si" and any(term in folded for term in _SI_INCOME):
        signals.add(SignalCode.GUARANTEED_INCOME)
    elif request.language_hint == "ta" and any(term in folded for term in _TA_INCOME):
        signals.add(SignalCode.GUARANTEED_INCOME)

    if _has_unnegated_match((_URGENCY,), text):
        signals.add(SignalCode.URGENCY_PRESSURE)
    elif request.language_hint == "si" and any(term in folded for term in _SI_URGENCY):
        signals.add(SignalCode.URGENCY_PRESSURE)
    elif request.language_hint == "ta" and any(term in folded for term in _TA_URGENCY):
        signals.add(SignalCode.URGENCY_PRESSURE)

    # The secrecy phrases contain their own "don't", so they are matched without negation checks.
    if _SECRECY.search(text):
        signals.add(SignalCode.SECRECY_REQUEST)
    if _has_unnegated_match((_PRIVATE_CHANNEL,), text):
        signals.add(SignalCode.PRIVATE_CHANNEL_REQUEST)
    if _has_unnegated_match((_ACCOUNT_THREAT,), text):
        signals.add(SignalCode.ACCOUNT_THREAT)
    if _NEW_NUMBER.search(text) and _has_unnegated_match(
        (_MONEY_REQUEST,), text, _PHRASE_BOUNDARY
    ):
        signals.add(SignalCode.NEW_NUMBER_MONEY_REQUEST)

    has_link = False
    for match in _URL.finditer(text):
        has_link = True
        raw_url = match.group(0).rstrip(".,);!?'\"")
        signals.update(_url_signals(raw_url))

    has_credential_request = SignalCode.CREDENTIAL_REQUEST in signals
    has_contextual_fee = any(_PAYMENT_CONTEXT.search(clause) for clause in payment_clauses)
    # A threat to an account plus a push to a link or a private chat is the classic
    # "account frozen" lure; a "new number" money request plus secrecy or urgency is the
    # family-emergency script.
    account_lure = SignalCode.ACCOUNT_THREAT in signals and (
        has_link or SignalCode.PRIVATE_CHANNEL_REQUEST in signals
    )
    family_script = SignalCode.NEW_NUMBER_MONEY_REQUEST in signals and bool(
        signals & {SignalCode.SECRECY_REQUEST, SignalCode.URGENCY_PRESSURE}
    )
    if has_credential_request or has_contextual_fee or account_lure or family_script:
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
    if signals & {SignalCode.ADVANCE_PAYMENT_REQUEST, SignalCode.NEW_NUMBER_MONEY_REQUEST}:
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


def _url_signals(raw: str) -> set[SignalCode]:
    """Inspect the structure of a URL without resolving or fetching it."""
    signals: set[SignalCode] = set()
    if any(character.isspace() or ord(character) < 32 for character in raw):
        return signals

    candidate = raw if "://" in raw else f"https://{raw}"
    try:
        parsed = urlsplit(candidate)
        host = (parsed.hostname or "").casefold().rstrip(".")
        # Accessing .port also validates malformed port syntax.
        _ = parsed.port
    except ValueError:
        return signals

    if parsed.scheme.casefold() not in {"http", "https"} or not host:
        return signals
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
    return signals


def analyze_url(request: UrlAnalysisRequest) -> AnalysisResponse:
    """Inspect URL structure only. Never resolve or fetch submitted addresses."""
    signals = _url_signals(request.url)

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
        rules_version="url-rules-v2",
        retention="not_stored",
    )
