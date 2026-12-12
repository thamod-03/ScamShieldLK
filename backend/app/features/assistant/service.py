from app.schemas.assistant import (
    AssistantAvailability,
    AssistantSourceCitation,
    AssistantSourceSearchResponse,
)


def get_assistant_availability(
    approved_count: int = 0,
    *,
    provider_ready: bool = False,
) -> AssistantAvailability:
    if approved_count == 0:
        status = "source_review_pending"
    elif not provider_ready:
        status = "provider_disabled"
    else:
        status = "ready"
    return AssistantAvailability(
        status=status,
        answers_enabled=approved_count > 0 and provider_ready,
        sources_available=approved_count,
    )


def build_source_search_response(
    sources: list[AssistantSourceCitation],
) -> AssistantSourceSearchResponse:
    return AssistantSourceSearchResponse(
        status="sources_found" if sources else "abstained",
        sources=sources,
    )
