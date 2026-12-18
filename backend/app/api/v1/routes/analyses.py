import asyncio
from typing import Literal

from fastapi import APIRouter, HTTPException, Request, Response

from app.core.shared_rate_limit import SharedRateLimitUnavailable, allow_request
from app.features.detector.image_ocr import (
    InvalidScreenshot,
    ScreenshotTooLarge,
    analyze_screenshot,
)
from app.features.detector.service import analyze_message, analyze_url
from app.features.explanations.groq import explain_signals
from app.features.explanations.second_opinion import request_second_opinion
from app.schemas.analysis import (
    AiSecondOpinion,
    AnalysisCapabilities,
    AnalysisRequest,
    AnalysisResponse,
    GeneratedExplanation,
    ImageAnalysisResponse,
    UrlAnalysisRequest,
)

router = APIRouter(tags=["analysis"])


@router.post(
    "/analyses/image",
    response_model=ImageAnalysisResponse,
    summary="Extract text from one screenshot and analyze it with advisory rules",
)
async def create_image_analysis(
    request: Request,
    response: Response,
    language_hint: Literal["en", "si", "ta"],
) -> ImageAnalysisResponse:
    response.headers["Cache-Control"] = "no-store"
    client_host = request.client.host if request.client else "unknown"
    settings = request.app.state.settings
    try:
        allowed, retry_after = await allow_request(
            settings=settings,
            local_limiter=request.app.state.ocr_limiter,
            scope="screenshot",
            identity=client_host,
            limit=settings.ocr_requests_per_minute,
        )
    except SharedRateLimitUnavailable:
        raise HTTPException(status_code=503, detail="image_analysis_unavailable") from None
    if not allowed:
        response.headers["Retry-After"] = str(retry_after)
        raise HTTPException(status_code=429, detail="image_analysis_rate_limited")

    content_type = (
        request.headers.get("content-type", "")
        .split(";", maxsplit=1)[0]
        .strip()
        .casefold()
    )
    if content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=415, detail="unsupported_image_type")
    raw = await request.body()
    try:
        return await asyncio.to_thread(
            analyze_screenshot,
            raw,
            content_type,
            language_hint,
            settings,
        )
    except ScreenshotTooLarge:
        raise HTTPException(status_code=413, detail="image_too_large") from None
    except InvalidScreenshot:
        raise HTTPException(status_code=422, detail="invalid_image") from None


@router.post(
    "/analyses",
    response_model=AnalysisResponse,
    summary="Analyze a suspicious message using advisory rules",
)
async def create_analysis(
    analysis_request: AnalysisRequest,
    response: Response,
    app_request: Request,
) -> AnalysisResponse:
    response.headers["Cache-Control"] = "no-store"
    result = analyze_message(analysis_request)
    explanation = None
    if analysis_request.explanation_consent:
        explanation = await _request_explanation(
            result, analysis_request.language_hint, app_request
        )
    second_opinion = None
    # Only when the rules found nothing: a second opinion never competes with matched rules.
    if analysis_request.second_opinion_consent and not result.signals:
        second_opinion = await _request_second_opinion(analysis_request, app_request)
    return result.model_copy(
        update={"explanation": explanation, "second_opinion": second_opinion}
    )


@router.post(
    "/analyses/url",
    response_model=AnalysisResponse,
    summary="Inspect URL structure using advisory rules without opening it",
)
async def create_url_analysis(
    analysis_request: UrlAnalysisRequest,
    response: Response,
    app_request: Request,
) -> AnalysisResponse:
    response.headers["Cache-Control"] = "no-store"
    result = analyze_url(analysis_request)
    explanation = None
    if analysis_request.explanation_consent:
        explanation = await _request_explanation(
            result, analysis_request.language_hint, app_request
        )
    return result.model_copy(update={"explanation": explanation})


@router.get(
    "/analysis-capabilities",
    response_model=AnalysisCapabilities,
    summary="Report optional analysis capabilities available on this server",
)
async def analysis_capabilities(request: Request, response: Response) -> AnalysisCapabilities:
    response.headers["Cache-Control"] = "no-store"
    settings = request.app.state.settings
    available = bool(settings.llm_enabled and settings.groq_api_key)
    return AnalysisCapabilities(
        llm_explanations_available=available,
        llm_second_opinion_available=available,
        screenshot_ocr_available=settings.ocr_enabled,
    )


async def _request_second_opinion(
    analysis_request: AnalysisRequest, request: Request
) -> AiSecondOpinion | None:
    settings = request.app.state.settings
    if not settings.llm_enabled or not settings.groq_api_key:
        return None
    client_host = request.client.host if request.client else "unknown"
    try:
        allowed, _retry_after = await allow_request(
            settings=settings,
            local_limiter=request.app.state.llm_limiter,
            # Shares the explanation quota; the DB limiter only accepts listed scopes.
            scope="analysis_llm",
            identity=client_host,
            limit=settings.groq_requests_per_minute,
        )
    except SharedRateLimitUnavailable:
        return None
    if not allowed:
        return None
    return await request_second_opinion(
        text=analysis_request.text,
        language=analysis_request.language_hint,
        settings=settings,
    )


async def _request_explanation(
    result: AnalysisResponse,
    language: Literal["en", "si", "ta"],
    request: Request,
) -> GeneratedExplanation | None:
    settings = request.app.state.settings
    if not settings.llm_enabled or not settings.groq_api_key or not result.signals:
        return None
    client_host = request.client.host if request.client else "unknown"
    try:
        allowed, _retry_after = await allow_request(
            settings=settings,
            local_limiter=request.app.state.llm_limiter,
            scope="analysis_llm",
            identity=client_host,
            limit=settings.groq_requests_per_minute,
        )
    except SharedRateLimitUnavailable:
        return None
    if not allowed:
        return None
    return await explain_signals(
        risk=result.risk,
        signals=[signal.code for signal in result.signals],
        language=language,
        settings=settings,
    )
