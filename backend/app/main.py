from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.requests import Request

from app import __version__
from app.api.v1.router import router as v1_router
from app.core.config import Settings
from app.core.rate_limit import InProcessRateLimiter
from app.core.request_limits import ReportBodyLimitMiddleware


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
    application.state.report_limiter = InProcessRateLimiter(app_settings.report_requests_per_minute)
    application.state.evidence_limiter = InProcessRateLimiter(20)
    application.state.auth_server_limiter = InProcessRateLimiter(30)
    application.state.account_deletion_limiter = InProcessRateLimiter(2)
    application.state.ocr_limiter = InProcessRateLimiter(app_settings.ocr_requests_per_minute)
    application.state.academy_progress_limiter = InProcessRateLimiter(
        app_settings.academy_progress_requests_per_minute
    )
    application.state.assistant_limiter = InProcessRateLimiter(
        app_settings.assistant_requests_per_minute
    )
    application.state.assistant_feedback_limiter = InProcessRateLimiter(5)

    @application.middleware("http")
    async def api_response_no_store(request: Request, call_next):
        response = await call_next(request)
        if request.url.path.startswith("/api/v1/"):
            response.headers["Cache-Control"] = "no-store"
        return response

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
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )
    application.add_middleware(
        ReportBodyLimitMiddleware,
        max_bytes=16_384,
        image_concurrency=app_settings.ocr_concurrency,
    )
    application.include_router(v1_router, prefix="/api/v1")
    return application


app = create_app()
