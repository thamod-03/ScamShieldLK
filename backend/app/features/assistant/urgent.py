"""Deterministic detection of urgent "it already happened" questions (RW-13).

When someone says they already shared a code, let a caller into their device, or sent
money, the assistant shows fixed, reviewed recovery steps first. This runs without Groq,
approved sources or the database, so it keeps working when generated answers are off.

Only intent codes are returned; the question is never echoed, stored or logged. A missed
case falls back to the always-visible recovery panel, and a false positive only shows calm
recovery steps, so the rules favour catching completed actions over precision.
"""

import re
import unicodedata
from typing import Literal

URGENT_RULES_VERSION = "urgent-v1"

UrgentIntent = Literal["credentials_shared", "remote_access_given", "money_sent"]
# Display order: protect accounts and devices before following up on payments.
_ORDER: tuple[UrgentIntent, ...] = ("credentials_shared", "remote_access_given", "money_sent")

_CREDENTIAL = (
    r"(?:otp|one[- ]time (?:password|passcode|code|pin)|verification code|security code|"
    r"sms code|pin(?: number| code)?|password|passcode|cvv|cvc|card (?:number|details)|"
    r"bank(?:ing)? (?:details|login|password)|login details)"
)
_SHARED_PAST = (
    r"(?:shared|gave|given|sent|told|entered|typed|provided|read out|disclosed|forwarded)"
)
_MONEY = (
    r"(?:money|cash|rupees|funds|payment|a fee|the fee|fees|a deposit|the deposit|"
    r"an advance|(?:rs\.?|lkr)\s?\d[\d,]*|\d[\d,]*\s?(?:rupees|rs|lkr))"
)
_REMOTE_APP = (
    r"(?:anydesk|teamviewer|rustdesk|quick ?support|screen[- ]?shar\w*|"
    r"remote (?:access|desktop|control)|an? apk|apk file|unknown app)"
)

_ENGLISH_RULES: dict[UrgentIntent, tuple[re.Pattern[str], ...]] = {
    "credentials_shared": (
        re.compile(rf"\b{_SHARED_PAST}\b.{{0,40}}\b{_CREDENTIAL}\b"),
        re.compile(rf"\b{_CREDENTIAL}\b.{{0,30}}\b(?:was|were|got|has been|have been)\s+"
                   rf"(?:shared|given|sent|stolen|leaked|used)\b"),
        re.compile(rf"\b{_CREDENTIAL}\b.{{0,40}}\b(?:i|we|he|she|they)\s+(?:then\s+|already\s+)?"
                   rf"(?:gave|shared|sent|told|entered|typed|read)\b"),
    ),
    "remote_access_given": (
        re.compile(rf"\b(?:installed|downloaded|opened|allowed|accepted|gave|enabled|turned on|"
                   rf"(?:made|had|got) me (?:to )?(?:install|download|open))\b"
                   rf".{{0,30}}\b{_REMOTE_APP}"),
        re.compile(rf"\b{_REMOTE_APP}.{{0,30}}\b(?:installed|downloaded)\b"),
        re.compile(r"\b(?:shared|sharing)\s+(?:my\s+)?screen\b"),
    ),
    "money_sent": (
        re.compile(rf"\b(?:paid|sent|transferred|deposited|wired|lost)\b.{{0,30}}\b{_MONEY}"),
        re.compile(r"\bmade\s+(?:a\s+|the\s+)?payment\b"),
        re.compile(r"\b(?:i|we)\s+(?:already\s+|have\s+|just\s+|then\s+)*paid\b"),
        re.compile(r"\b(?:money|funds|amount)\b.{0,20}\b(?:was|were|has been|got)\s+"
                   r"(?:taken|deducted|debited|withdrawn|transferred|stolen)\b"),
    ),
}

# Draft Sinhala, Tamil and romanised Sinhala ("Singlish") phrases awaiting fluent review
# (D19). They run whatever the interface language is: people often type in another language.
_PHRASES: dict[UrgentIntent, tuple[str, ...]] = {
    "credentials_shared": (
        # Sinhala
        "otp එක දුන්නා", "otp එක දුන්න", "otp එක යැව්වා", "otp අංකය දුන්නා", "pin එක දුන්නා",
        "pin අංකය දුන්නා", "මුරපදය දුන්නා", "මුරපදය කිව්වා", "කේතය දුන්නා", "කාඩ් අංකය දුන්නා",
        # Tamil
        "otp கொடுத்தேன்", "otp-ஐ கொடுத்தேன்", "otp அனுப்பினேன்", "otp-ஐ அனுப்பினேன்",
        "otp சொன்னேன்", "pin கொடுத்தேன்", "pin எண்ணை கொடுத்தேன்", "கடவுச்சொல்லை கொடுத்தேன்",
        "கடவுச்சொல்லைச் சொன்னேன்", "அட்டை எண்ணை கொடுத்தேன்",
        # Singlish
        "otp eka dunna", "otp eka ewwa", "pin eka dunna", "password eka dunna",
    ),
    "remote_access_given": (
        "ඇප් එක ඉන්ස්ටෝල් කළා", "යෙදුම ස්ථාපනය කළා", "ඇප් එකක් ඩවුන්ලෝඩ් කළා", "තිරය බෙදා ගත්තා",
        "செயலியை நிறுவினேன்", "ஆப்பை இன்ஸ்டால் செய்தேன்", "திரையைப் பகிர்ந்தேன்",
        "app eka install kala", "anydesk install kala",
    ),
    "money_sent": (
        "සල්ලි යැව්වා", "සල්ලි දැම්මා", "සල්ලි ගෙව්වා", "මුදල් යැව්වා", "මුදල් ගෙව්වා",
        "ගාස්තුව ගෙව්වා", "මුදල් මාරු කළා", "මුදල් තැන්පත් කළා",
        "பணம் அனுப்பினேன்", "பணத்தை அனுப்பினேன்", "பணம் செலுத்தினேன்", "பணத்தை செலுத்தினேன்",
        "கட்டணம் செலுத்தினேன்", "பணத்தை மாற்றினேன்", "பணம் போட்டேன்", "பணம் இழந்தேன்",
        "salli ewwa", "salli damma", "salli gewwa",
    ),
}

# "no" is left out on purpose: "Oh no, I shared my OTP" is urgent.
_NEGATION = re.compile(
    r"\b(?:not|never|didn.t|did not|haven.t|have not|hasn.t|has not|wasn.t|weren.t|won.t|"
    r"don.t|do not|nobody|no one)\b"
)
_CLAUSE_BOUNDARY = re.compile(r"[.!?;\n]|\bbut\b")
_INVISIBLE = dict.fromkeys(map(ord, "​‌‍﻿"))


def _normalize(text: str) -> str:
    text = unicodedata.normalize("NFC", text).translate(_INVISIBLE)
    text = text.replace("’", "'").replace("‘", "'").casefold()
    return re.sub(r"[ \t]+", " ", text)


_NORMALIZED_PHRASES = {
    intent: tuple(_normalize(phrase) for phrase in phrases) for intent, phrases in _PHRASES.items()
}


def _clause_start(text: str, position: int) -> int:
    start = 0
    for boundary in _CLAUSE_BOUNDARY.finditer(text, 0, position):
        start = boundary.end()
    return start


def _english_match(patterns: tuple[re.Pattern[str], ...], text: str) -> bool:
    for pattern in patterns:
        for match in pattern.finditer(text):
            preceding = text[_clause_start(text, match.start()) : match.start()]
            if _NEGATION.search(preceding) is None and _NEGATION.search(match.group(0)) is None:
                return True
    return False


def detect_urgent_intents(question: str) -> list[UrgentIntent]:
    """Return the urgent situations described in the question, in display order."""
    text = _normalize(question)
    found = {
        intent
        for intent in _ORDER
        if _english_match(_ENGLISH_RULES[intent], text)
        or any(phrase in text for phrase in _NORMALIZED_PHRASES[intent])
    }
    return [intent for intent in _ORDER if intent in found]
