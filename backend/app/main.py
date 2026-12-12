from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.requests import Request

from app import __version__
from app.api.v1.router import router as v1_router
from app.core.config import Settings
from app.core.rate_limit import InProcessRateLimiter


def create_app(settings: Settings | None = None) -> FastAPI:
    app_settings = settings or Settings()
    application = FastAPI(
        title="ScamShield LK API",
        description="Domain API for ScamShield LK digital-safety features.",
        version=__version__,
        docs_url="/api/docs" if app_settings.environment != "production" else None,
        redoc_url=None,
        openapi_url="/api/openapi.json" if app_settings.environment != "production" else None,
    )
    application.state.settings = app_settings
    application.state.llm_limiter = InProcessRateLimiter(app_settings.groq_requests_per_minute)

    @application.exception_handler(RequestValidationError)
    async def validation_error_handler(
        _request: Request,
        _error: RequestValidationError,
    ) -> JSONResponse:
        return JSONResponse(
            status_code=422,
            content={
                "error": "invalid_request",
                "detail": "Check the message type, language, and length, then try again.",
            },
            headers={"Cache-Control": "no-store"},
        )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=app_settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )
    application.include_router(v1_router, prefix="/api/v1")
    return application


app = create_app()
