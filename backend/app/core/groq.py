"""Request details shared by every Groq call (explanations and the Safety Assistant)."""

# Groq sits behind Cloudflare, which rejects Python's default urllib User-Agent with
# 403 "error code: 1010". A plain product identifier is enough; it carries no user data.
USER_AGENT = "ScamShieldLK-API/1.0"

# Responses are JSON with escaped Sinhala/Tamil text (up to 6 bytes per character).
MAX_RESPONSE_BYTES = 32_768


def reasoning_options(model: str) -> dict[str, object]:
    """Keep hidden reasoning short and out of the response for gpt-oss models.

    Reasoning tokens count against max_completion_tokens; at the default effort they used most
    of the budget and the JSON answer was cut off. Other models may reject these fields.
    """
    if model.startswith("openai/gpt-oss"):
        return {"reasoning_effort": "low", "include_reasoning": False}
    return {}


def headers(api_key: str) -> dict[str, str]:
    return {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "User-Agent": USER_AGENT,
    }
