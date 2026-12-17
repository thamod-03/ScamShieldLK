import io
import re
import shutil
import subprocess
import warnings
from dataclasses import dataclass
from functools import lru_cache
from typing import Literal

from PIL import Image, ImageOps

from app.core.config import Settings
from app.features.detector.service import RULES_VERSION, analyze_message
from app.schemas.analysis import (
    AnalysisRequest,
    AnalysisResponse,
    ImageAnalysisResponse,
    LimitationCode,
    NextStepCode,
    RiskLevel,
)

Language = Literal["en", "si", "ta"]
_MAX_IMAGE_PIXELS = 16_000_000
_MAX_ANALYSIS_TEXT_CHARS = 5_000
_CONTENT_TYPES = {"image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WEBP"}
_TESSERACT_LANGUAGES = {"en": "eng", "si": "sin", "ta": "tam"}
_CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
# A single OCR line break may be where the screenshot wrapped (a phrase continues) or a real
# break (a sender line, a "do not share" disclaimer). Both readings are analyzed and the more
# cautious result is kept, so wrapping cannot hide a phrase and joining cannot widen negation.
_WRAPPED_LINE = re.compile(r"[ \t]*(?<!\n)\n(?!\n)[ \t]*")
_BLANK_LINES = re.compile(r"\n\s*\n")
OCR_RULES_VERSION = f"{RULES_VERSION}+local-ocr-v2"


_RISK_ORDER = {
    RiskLevel.INCONCLUSIVE: 0,
    RiskLevel.LOW_RISK: 1,
    RiskLevel.SUSPICIOUS: 2,
    RiskLevel.HIGH_RISK: 3,
}


def normalize_line_endings(text: str) -> str:
    # Tesseract on Windows ends lines with \r\n; treat every line ending the same way.
    return text.replace("\r\n", "\n").replace("\r", "\n")


def join_wrapped_lines(text: str) -> str:
    text = normalize_line_endings(text)
    return _WRAPPED_LINE.sub(" ", _BLANK_LINES.sub("\n\n", text)).replace("\n\n", "\n")


class InvalidScreenshot(Exception):
    pass


class ScreenshotTooLarge(Exception):
    pass


@dataclass(frozen=True)
class ScreenshotWork:
    png_bytes: bytes


def _prepare_image(raw: bytes, content_type: str) -> ScreenshotWork:
    expected_format = _CONTENT_TYPES.get(content_type.split(";", maxsplit=1)[0].strip().casefold())
    if not expected_format or not raw:
        raise InvalidScreenshot

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(raw)) as source:
                if source.format != expected_format or getattr(source, "n_frames", 1) != 1:
                    raise InvalidScreenshot
                width, height = source.size
                if width < 1 or height < 1 or width * height > _MAX_IMAGE_PIXELS:
                    raise ScreenshotTooLarge
                source.verify()
            with Image.open(io.BytesIO(raw)) as source:
                source.load()
                oriented = ImageOps.exif_transpose(source)
                if "A" in oriented.getbands() or "transparency" in oriented.info:
                    rgba = oriented.convert("RGBA")
                    background = Image.new("RGBA", rgba.size, "white")
                    normalized = Image.alpha_composite(background, rgba).convert("RGB")
                else:
                    normalized = oriented.convert("RGB")
                output = io.BytesIO()
                normalized.save(output, format="PNG", optimize=False)
                return ScreenshotWork(png_bytes=output.getvalue())
    except ScreenshotTooLarge:
        raise
    except (Image.DecompressionBombError, Image.DecompressionBombWarning):
        raise ScreenshotTooLarge from None
    except InvalidScreenshot:
        raise
    except (OSError, ValueError, SyntaxError):
        raise InvalidScreenshot from None


def normalize_screenshot_evidence(raw: bytes, content_type: str) -> bytes:
    """Validate, orient, and strip metadata from one evidence image without running OCR."""
    return _prepare_image(raw, content_type).png_bytes


@lru_cache(maxsize=4)
def _available_languages(executable: str, timeout: float) -> frozenset[str] | None:
    try:
        result = subprocess.run(
            [executable, "--list-langs"],
            check=False,
            capture_output=True,
            text=True,
            timeout=min(timeout, 3.0),
            shell=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    if result.returncode != 0:
        return None
    return frozenset(line.strip() for line in result.stdout.splitlines()[1:] if line.strip())


def _ocr_text(image: ScreenshotWork, language: Language, settings: Settings) -> str | None:
    if not settings.ocr_enabled:
        return None
    executable = settings.tesseract_cmd or shutil.which("tesseract")
    if not executable:
        return None
    available = _available_languages(executable, settings.ocr_timeout_seconds)
    if available is None:
        return None

    requested_languages = {_TESSERACT_LANGUAGES[language], "eng"}
    if not requested_languages.issubset(available):
        raise LookupError("language_data_unavailable")
    language_argument = "+".join(sorted(requested_languages))
    try:
        result = subprocess.run(
            [executable, "stdin", "stdout", "-l", language_argument, "--psm", "6"],
            input=image.png_bytes,
            check=False,
            capture_output=True,
            timeout=settings.ocr_timeout_seconds,
            shell=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    if result.returncode != 0:
        return None
    try:
        extracted = result.stdout.decode("utf-8", errors="strict")
    except UnicodeDecodeError:
        return None
    return _CONTROL_CHARS.sub("", extracted).strip()


def _inconclusive_analysis(
    language: Language,
    failure: LimitationCode,
) -> AnalysisResponse:
    limitations = {
        LimitationCode.RULES_ARE_NOT_PROOF,
        LimitationCode.NO_LIVE_REPUTATION_CHECK,
        LimitationCode.NO_ML_CLASSIFIER,
        LimitationCode.OCR_QUALITY_UNVALIDATED,
        failure,
    }
    if language in {"si", "ta"}:
        limitations.add(LimitationCode.NON_ENGLISH_RULES_UNREVIEWED)
    return AnalysisResponse(
        risk=RiskLevel.INCONCLUSIVE,
        signals=[],
        safe_next_steps=[NextStepCode.TREAT_AS_INCONCLUSIVE, NextStepCode.VERIFY_INDEPENDENTLY],
        limitations=sorted(limitations, key=lambda item: item.value),
        rules_version=OCR_RULES_VERSION,
        retention="not_stored",
    )


def analyze_screenshot(
    raw: bytes,
    content_type: str,
    language: Language,
    settings: Settings,
) -> ImageAnalysisResponse:
    image = _prepare_image(raw, content_type)
    try:
        extracted = _ocr_text(image, language, settings)
    except LookupError:
        return ImageAnalysisResponse(
            ocr_status="unsupported_language",
            analysis=_inconclusive_analysis(language, LimitationCode.OCR_LANGUAGE_UNSUPPORTED),
        )
    if extracted is None:
        return ImageAnalysisResponse(
            ocr_status="unavailable",
            analysis=_inconclusive_analysis(language, LimitationCode.OCR_ENGINE_UNAVAILABLE),
        )
    if not extracted:
        return ImageAnalysisResponse(
            ocr_status="unreadable",
            analysis=_inconclusive_analysis(language, LimitationCode.OCR_NO_TEXT_EXTRACTED),
        )

    readings = (normalize_line_endings(extracted), join_wrapped_lines(extracted))
    truncated = len(readings[0]) > _MAX_ANALYSIS_TEXT_CHARS
    analysis = max(
        (
            analyze_message(AnalysisRequest(
                input_type="message",
                text=reading[:_MAX_ANALYSIS_TEXT_CHARS],
                language_hint=language,
                explanation_consent=False,
            ))
            for reading in readings
        ),
        key=lambda result: (_RISK_ORDER[result.risk], len(result.signals)),
    )
    limitations = set(analysis.limitations)
    limitations.add(LimitationCode.OCR_QUALITY_UNVALIDATED)
    if truncated:
        limitations.add(LimitationCode.OCR_TEXT_TRUNCATED)
    analysis = analysis.model_copy(update={
        "limitations": sorted(limitations, key=lambda item: item.value),
        "rules_version": OCR_RULES_VERSION,
        "explanation": None,
    })
    return ImageAnalysisResponse(ocr_status="completed", analysis=analysis)
