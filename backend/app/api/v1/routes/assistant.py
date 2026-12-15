import asyncio
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Path, Query, Request, Response
from pydantic import ValidationError

from app.core.auth import SupabasePrincipal, require_supabase_user
from app.core.config import Settings
from app.core.shared_rate_limit import SharedRateLimitUnavailable, allow_request
from app.features.assistant.groq import generate_grounded_answer, redact_question
from app.features.assistant.review_store import (
    AssistantReviewConflict,
    AssistantReviewForbidden,
    AssistantReviewUnavailable,
    decide_assistant_source,
    is_assistant_source_reviewer,
    list_assistant_sources_for_review,
    propose_assistant_source,
)
from app.features.assistant.service import build_source_search_response, get_assistant_availability
from app.features.assistant.store import (
    count_approved_sources,
    record_assistant_feedback,
    search_approved_sources,
)
from app.features.assistant.urgent import URGENT_RULES_VERSION, detect_urgent_intents
from app.schemas.assistant import (
    AssistantAnswerRequest,
    AssistantAnswerResponse,
    AssistantAvailability,
    AssistantSourceSearchRequest,
    AssistantSourceSearchResponse,
    AssistantUrgentCheckRequest,
    AssistantUrgentCheckResponse,
)
from app.schemas.assistant_feedback import (
    AssistantFeedbackReceipt,
    AssistantFeedbackRequest,
)
from app.schemas.assistant_review import (
    AssistantSourceProposalReceipt,
    AssistantSourceProposalRequest,
    AssistantSourceReviewDecision,
    AssistantSourceReviewQueue,
    AssistantSourceReviewReceipt,
    AssistantSourceReviewRecord,
)

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.post("/feedback", response_model=AssistantFeedbackReceipt)
async def submit_assistant_feedback(
    feedback: AssistantFeedbackRequest,
    request: Request,
    response: Response,
) -> AssistantFeedbackReceipt:
    response.headers["Cache-Control"] = "no-store"
    client_host = request.client.host if request.client else "unknown"
    settings: Settings = request.app.state.settings
    try:
        allowed, retry_after = await allow_request(
            settings=settings,
            local_limiter=request.app.state.assistant_feedback_limiter,
            scope="assistant_feedback",
            identity=client_host,
            limit=5,
        )
    except SharedRateLimitUnavailable:
        raise HTTPException(status_code=503, detail="assistant_feedback_unavailable") from None
    if not allowed:
        response.headers["Retry-After"] = str(retry_after)
        raise HTTPException(status_code=429, detail="assistant_feedback_rate_limited")
    await asyncio.to_thread(
        record_assistant_feedback,
        language=feedback.language,
        helpful=feedback.helpful,
        settings=settings,
    )
    return AssistantFeedbackReceipt(accepted=True)


async def _require_source_reviewer(principal: SupabasePrincipal, request: Request) -> None:
    try:
        allowed = await is_assistant_source_reviewer(
            principal.user_id,
            request.app.state.settings,
        )
    except AssistantReviewUnavailable:
        raise HTTPException(status_code=503, detail="assistant_review_unavailable") from None
    if not allowed:
        raise HTTPException(status_code=403, detail="assistant_source_reviewer_required")


@router.get(
    "/availability",
    response_model=AssistantAvailability,
    summary="Report whether reviewed sources enable assistant answers",
)
async def assistant_availability(
    request: Request,
    response: Response,
) -> AssistantAvailability:
    response.headers["Cache-Control"] = "no-store"
    settings: Settings = request.app.state.settings
    approved_count = await asyncio.to_thread(count_approved_sources, settings)
    provider_ready = bool(
        settings.assistant_enabled
        and settings.llm_enabled
        and settings.groq_api_key
    )
    return get_assistant_availability(approved_count, provider_ready=provider_ready)


@router.post(
    "/urgent-check",
    response_model=AssistantUrgentCheckResponse,
    summary="Detect urgent 'already shared or paid' situations with fixed rules",
)
async def check_urgent_question(
    body: AssistantUrgentCheckRequest,
    response: Response,
) -> AssistantUrgentCheckResponse:
    """Return intent codes only. Runs in memory with bounded input, like the text detector:
    no provider, database or rate-limit dependency, so it works while answers are off.
    The question is not stored, logged or echoed."""
    response.headers["Cache-Control"] = "no-store"
    intents = detect_urgent_intents(body.question)
    return AssistantUrgentCheckResponse(
        urgent=bool(intents),
        intents=intents,
        rules_version=URGENT_RULES_VERSION,
    )


@router.post(
    "/sources/search",
    response_model=AssistantSourceSearchResponse,
    summary="Retrieve current approved sources matching a question",
)
async def search_assistant_sources(
    body: AssistantSourceSearchRequest,
    request: Request,
    response: Response,
) -> AssistantSourceSearchResponse:
    response.headers["Cache-Control"] = "no-store"
    client_host = request.client.host if request.client else "unknown"
    settings: Settings = request.app.state.settings
    try:
        allowed, retry_after = await allow_request(
            settings=settings,
            local_limiter=request.app.state.assistant_limiter,
            scope="assistant",
            identity=client_host,
            limit=settings.assistant_requests_per_minute,
        )
    except SharedRateLimitUnavailable:
        raise HTTPException(status_code=503, detail="assistant_unavailable") from None
    if not allowed:
        response.headers["Retry-After"] = str(retry_after)
        raise HTTPException(status_code=429, detail="assistant_rate_limited")

    safe_question = redact_question(body.question)
    sources = await asyncio.to_thread(
        search_approved_sources,
        question=safe_question,
        language=body.language,
        settings=settings,
    )
    return build_source_search_response(sources)


@router.post(
    "/answers",
    response_model=AssistantAnswerResponse,
    summary="Generate a cited answer from current approved sources after explicit consent",
)
async def answer_assistant_question(
    body: AssistantAnswerRequest,
    request: Request,
    response: Response,
) -> AssistantAnswerResponse:
    response.headers["Cache-Control"] = "no-store"
    settings: Settings = request.app.state.settings
    if not (settings.assistant_enabled and settings.llm_enabled and settings.groq_api_key):
        raise HTTPException(status_code=503, detail="assistant_unavailable")

    client_host = request.client.host if request.client else "unknown"
    try:
        allowed, retry_after = await allow_request(
            settings=settings,
            local_limiter=request.app.state.assistant_limiter,
            scope="assistant",
            identity=client_host,
            limit=settings.assistant_requests_per_minute,
        )
    except SharedRateLimitUnavailable:
        raise HTTPException(status_code=503, detail="assistant_unavailable") from None
    if not allowed:
        response.headers["Retry-After"] = str(retry_after)
        raise HTTPException(status_code=429, detail="assistant_rate_limited")

    approved_count = await asyncio.to_thread(count_approved_sources, settings)
    if approved_count == 0:
        return AssistantAnswerResponse(status="abstained")

    safe_question = redact_question(body.question)
    sources = await asyncio.to_thread(
        search_approved_sources,
        question=safe_question,
        language=body.language,
        settings=settings,
    )
    if not sources:
        return AssistantAnswerResponse(status="abstained")

    result = await generate_grounded_answer(
        question=safe_question,
        language=body.language,
        sources=sources,
        settings=settings,
    )
    if result is None:
        return AssistantAnswerResponse(status="abstained")
    answer, citations = result
    return AssistantAnswerResponse(status="answered", answer=answer, sources=citations)


@router.get(
    "/review/sources",
    response_model=AssistantSourceReviewQueue,
    summary="List source records for an authorized human review",
)
async def get_assistant_source_review_queue(
    request: Request,
    response: Response,
    principal: SupabasePrincipal = Depends(require_supabase_user),
    status: Literal["proposed", "approved", "revoked"] | None = None,
    limit: int = Query(default=10, ge=1, le=10),
) -> AssistantSourceReviewQueue:
    response.headers["Cache-Control"] = "no-store"
    await _require_source_reviewer(principal, request)
    try:
        rows = await list_assistant_sources_for_review(
            principal.user_id,
            status,
            limit,
            request.app.state.settings,
        )
        sources = [AssistantSourceReviewRecord.model_validate(row) for row in rows]
    except (AssistantReviewUnavailable, ValidationError, TypeError):
        raise HTTPException(status_code=503, detail="assistant_review_unavailable") from None
    return AssistantSourceReviewQueue(sources=sources, count=len(sources))


@router.post(
    "/review/sources",
    response_model=AssistantSourceProposalReceipt,
    summary="Propose source metadata and excerpts for human review",
)
async def submit_assistant_source_proposal(
    proposal: AssistantSourceProposalRequest,
    request: Request,
    response: Response,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> AssistantSourceProposalReceipt:
    response.headers["Cache-Control"] = "no-store"
    await _require_source_reviewer(principal, request)
    try:
        result = await propose_assistant_source(
            principal.user_id,
            proposal,
            request.app.state.settings,
        )
        return AssistantSourceProposalReceipt.model_validate(result)
    except AssistantReviewForbidden:
        raise HTTPException(status_code=403, detail="assistant_source_reviewer_required") from None
    except AssistantReviewConflict:
        raise HTTPException(status_code=409, detail="assistant_source_state_conflict") from None
    except (AssistantReviewUnavailable, ValidationError, TypeError):
        raise HTTPException(status_code=503, detail="assistant_review_unavailable") from None


@router.post(
    "/review/sources/{source_id}/decision",
    response_model=AssistantSourceReviewReceipt,
    summary="Approve, reject, or revoke a proposed assistant source",
)
async def decide_assistant_source_review(
    source_id: Annotated[str, Path(pattern=r"^[A-Za-z0-9_-]{1,80}$")],
    decision: AssistantSourceReviewDecision,
    request: Request,
    response: Response,
    principal: SupabasePrincipal = Depends(require_supabase_user),
) -> AssistantSourceReviewReceipt:
    response.headers["Cache-Control"] = "no-store"
    await _require_source_reviewer(principal, request)
    try:
        result = await decide_assistant_source(
            principal.user_id,
            source_id,
            decision,
            request.app.state.settings,
        )
        return AssistantSourceReviewReceipt.model_validate(result)
    except AssistantReviewForbidden:
        raise HTTPException(status_code=403, detail="assistant_source_reviewer_required") from None
    except AssistantReviewConflict:
        raise HTTPException(status_code=409, detail="assistant_source_state_conflict") from None
    except (AssistantReviewUnavailable, ValidationError, TypeError):
        raise HTTPException(status_code=503, detail="assistant_review_unavailable") from None
