from fastapi import APIRouter

from app.schemas.health import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse, summary="Check API process health")
async def health_check() -> HealthResponse:
    """Report API process liveness without claiming database/provider readiness."""
    return HealthResponse(status="ok", service="scamshield-api")
