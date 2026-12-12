from fastapi import APIRouter, Response

from app.features.detector.service import analyze_message
from app.schemas.analysis import AnalysisRequest, AnalysisResponse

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
