from fastapi import APIRouter, Response

from app.features.detector.service import analyze_message, analyze_url
from app.schemas.analysis import AnalysisRequest, AnalysisResponse, UrlAnalysisRequest

router = APIRouter(tags=["analysis"])


@router.post(
    "/analyses",
    response_model=AnalysisResponse,
    summary="Analyze a suspicious message using advisory rules",
)
async def create_analysis(
    request: AnalysisRequest,
    response: Response,
) -> AnalysisResponse:
    response.headers["Cache-Control"] = "no-store"
    return analyze_message(request)


@router.post(
    "/analyses/url",
    response_model=AnalysisResponse,
    summary="Inspect URL structure using advisory rules without opening it",
)
async def create_url_analysis(
    request: UrlAnalysisRequest,
    response: Response,
) -> AnalysisResponse:
    response.headers["Cache-Control"] = "no-store"
    return analyze_url(request)
