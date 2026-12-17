"""Screenshot OCR post-processing. Tesseract itself is not needed: its output is stubbed."""

import io

import pytest
from PIL import Image

from app.features.detector import image_ocr
from app.features.detector.service import RULES_VERSION
from app.schemas.analysis import SignalCode


@pytest.mark.parametrize(
    ("raw", "joined"),
    [
        ("Pay the fee\ntoday", "Pay the fee today"),
        ("Pay the fee \n  today", "Pay the fee today"),
        ("First paragraph\n\nSecond", "First paragraph\nSecond"),
        ("a\n \n\nb\nc", "a\nb c"),
        ("Pay the fee\r\ntoday\r\n\r\nNext", "Pay the fee today\nNext"),
    ],
)
def test_wrapped_lines_are_joined_but_paragraphs_kept(raw: str, joined: str) -> None:
    assert image_ocr.join_wrapped_lines(raw) == joined


def _png() -> bytes:
    buffer = io.BytesIO()
    Image.new("RGB", (40, 20), "white").save(buffer, format="PNG")
    return buffer.getvalue()


def test_ocr_text_split_across_lines_still_matches(monkeypatch, make_settings) -> None:
    # Sinhala "ගාස්තුව ගෙවන්න" wrapped onto two lines in the screenshot (fictional).
    wrapped = "\u0d9c\u0dcf\u0dc3\u0dca\u0dad\u0dd4\u0dc0\n\u0d9c\u0dd9\u0dc0\u0db1\u0dca\u0db1."
    monkeypatch.setattr(image_ocr, "_ocr_text", lambda *_: wrapped)
    result = image_ocr.analyze_screenshot(_png(), "image/png", "si", make_settings())
    assert result.ocr_status == "completed"
    assert SignalCode.ADVANCE_PAYMENT_REQUEST in {s.code for s in result.analysis.signals}
    assert result.analysis.rules_version == f"{RULES_VERSION}+local-ocr-v2"


def test_unreadable_screenshot_is_inconclusive(monkeypatch, make_settings) -> None:
    monkeypatch.setattr(image_ocr, "_ocr_text", lambda *_: "")
    result = image_ocr.analyze_screenshot(_png(), "image/png", "en", make_settings())
    assert result.ocr_status == "unreadable"
    assert result.analysis.risk.value == "inconclusive"
    assert result.analysis.rules_version == f"{RULES_VERSION}+local-ocr-v2"


def test_joining_lines_does_not_let_a_disclaimer_hide_a_request(monkeypatch, make_settings) -> None:
    # A disclaimer line without a full stop must not negate the request on the next line.
    text = "Do not share this code with anyone\r\nSend your OTP to 0770000000 to unlock it"
    monkeypatch.setattr(image_ocr, "_ocr_text", lambda *_: text)
    result = image_ocr.analyze_screenshot(_png(), "image/png", "en", make_settings())
    assert SignalCode.CREDENTIAL_REQUEST in {s.code for s in result.analysis.signals}
    assert result.analysis.risk.value == "high_risk"
