from typing import Literal

from fastapi import APIRouter, Request, Response

from app.features.detector.service import analyze_message, analyze_url
from app.features.explanations.groq import explain_signals
from app.schemas.analysis import (
    AnalysisCapabilities,
    AnalysisRequest,
    AnalysisResponse,
    GeneratedExplanation,
    UrlAnalysisRequest,
)

router = APIRouter(tags=["analysis"])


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
    return result.model_copy(update={"explanation": explanation})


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
    return AnalysisCapabilities(
        llm_explanations_available=bool(settings.llm_enabled and settings.groq_api_key)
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
    if not request.app.state.llm_limiter.allow(client_host):
        return None
    return await explain_signals(
        risk=result.risk,
        signals=[signal.code for signal in result.signals],
        language=language,
        settings=settings,
    )
