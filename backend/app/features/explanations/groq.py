import asyncio
import json
import re
from typing import Literal
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.core.config import Settings
from app.schemas.analysis import RiskLevel, SignalCode

Locale = Literal["en", "si", "ta"]
_MAX_RESPONSE_BYTES = 8_192
_UNSAFE_OUTPUT = re.compile(r"(?:https?://|www\.|(?:\+?\d[\s().-]*){7,})", re.IGNORECASE)


class SignalExplanation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    code: SignalCode
    explanation: str = Field(min_length=1, max_length=300)


class ExplanationOutput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    summary: str = Field(min_length=1, max_length=400)
    signal_explanations: list[SignalExplanation] = Field(max_length=9)


async def explain_signals(
    *,
    risk: RiskLevel,
    signals: list[SignalCode],
    language: Locale,
    settings: Settings,
) -> ExplanationOutput | None:
    """Explain existing codes only. Disabled unless an explicit opt-in path enables it."""
    if not settings.llm_enabled or not settings.groq_api_key or not signals:
        return None

    payload = {
        "model": settings.groq_model,
        "messages": [
            {
                "role": "system",
                "content": (
                    "Explain only the supplied scam-warning codes in calm, plain language. "
                    "Never change the risk assessment, add evidence, give URLs or phone numbers, "
                    "or claim certainty. Return the requested language."
                ),
            },
            {
                "role": "user",
                "content": json.dumps(
                    {
                        "risk": risk.value,
                        "signals": [signal.value for signal in signals],
                        "language": language,
                    },
                    separators=(",", ":"),
                ),
            },
        ],
        "temperature": 0,
        "max_completion_tokens": 350,
        "response_format": {
            "type": "json_schema",
            "json_schema": {
                "name": "scamshield_explanation",
                "strict": True,
                "schema": {
                    "type": "object",
                    "properties": {
                        "summary": {"type": "string"},
                        "signal_explanations": {
                            "type": "array",
                            "items": {
                                "type": "object",
                                "properties": {
                                    "code": {
                                        "type": "string",
                                        "enum": [signal.value for signal in SignalCode],
                                    },
                                    "explanation": {"type": "string"},
                                },
                                "required": ["code", "explanation"],
                                "additionalProperties": False,
                            },
                        },
                    },
                    "required": ["summary", "signal_explanations"],
                    "additionalProperties": False,
                },
            },
        },
    }
    request = Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {settings.groq_api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        raw = await asyncio.to_thread(_post_json, request, settings.groq_timeout_seconds)
        response = json.loads(raw)
        content = response["choices"][0]["message"]["content"]
        output = ExplanationOutput.model_validate_json(content)
    except (
        HTTPError,
        URLError,
        TimeoutError,
        OSError,
        ValueError,
        KeyError,
        IndexError,
        TypeError,
        ValidationError,
    ):
        return None

    expected = [signal.value for signal in signals]
    actual = [item.code.value for item in output.signal_explanations]
    if actual != expected:
        return None
    if _UNSAFE_OUTPUT.search(output.summary) or any(
        _UNSAFE_OUTPUT.search(item.explanation) for item in output.signal_explanations
    ):
        return None
    return output


def _post_json(request: Request, timeout_seconds: float) -> bytes:
    with urlopen(request, timeout=timeout_seconds) as response:
        return response.read(_MAX_RESPONSE_BYTES + 1)[:_MAX_RESPONSE_BYTES]
