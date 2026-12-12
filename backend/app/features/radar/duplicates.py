import re
import unicodedata

from app.schemas.moderation import ModerationReport

_EMAIL = re.compile(r"\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b", re.IGNORECASE)
_URL = re.compile(r"\b(?:https?://|www\.)\S+", re.IGNORECASE)
_PHONE = re.compile(r"(?<!\w)\+?\d[\d ()-]{7,}\d(?!\w)")
_LONG_NUMBER = re.compile(r"(?<!\d)\d{5,}(?!\d)")
_WORD = re.compile(r"[^\W_]+", re.UNICODE)


def _description_tokens(value: str | None) -> set[str]:
    if not value:
        return set()
    redacted = _EMAIL.sub(" ", value)
    redacted = _URL.sub(" ", redacted)
    redacted = _PHONE.sub(" ", redacted)
    redacted = _LONG_NUMBER.sub(" ", redacted)
    normalized = unicodedata.normalize("NFKC", redacted).casefold()
    return {token for token in _WORD.findall(normalized) if len(token) > 1}


def find_possible_duplicate_pairs(
    reports: list[ModerationReport],
    *,
    max_pairs: int = 50,
) -> list[tuple[ModerationReport, ModerationReport]]:
    """Suggest close, same-language wording matches without returning report text or scores."""
    candidates = [
        (report, _description_tokens(report.description))
        for report in reports
        if report.status not in ("rejected", "published") and report.district is not None
    ]
    pairs: list[tuple[ModerationReport, ModerationReport]] = []
    for index, (left, left_tokens) in enumerate(candidates):
        if len(left_tokens) < 6:
            continue
        for right, right_tokens in candidates[index + 1 :]:
            if len(right_tokens) < 6:
                continue
            if (
                left.category != right.category
                or left.encounter_channel != right.encounter_channel
                or left.district != right.district
                or left.language != right.language
                or abs((left.occurred_on - right.occurred_on).days) > 14
            ):
                continue
            shared = len(left_tokens & right_tokens)
            smaller = min(len(left_tokens), len(right_tokens))
            combined = len(left_tokens | right_tokens)
            if shared >= 5 and shared / smaller >= 0.8 and shared / combined >= 0.65:
                pairs.append((left, right))
                if len(pairs) >= max_pairs:
                    return pairs
    return pairs
