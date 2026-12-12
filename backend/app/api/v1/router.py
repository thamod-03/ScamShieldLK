from fastapi import APIRouter

from app.api.v1.routes.academy import router as academy_router
from app.api.v1.routes.analyses import router as analyses_router
from app.api.v1.routes.assistant import router as assistant_router
from app.api.v1.routes.auth import router as auth_router
from app.api.v1.routes.health import router as health_router
from app.api.v1.routes.maintenance import router as maintenance_router
from app.api.v1.routes.moderation import router as moderation_router
from app.api.v1.routes.radar import router as radar_router

router = APIRouter()
router.include_router(auth_router)
router.include_router(health_router)
router.include_router(analyses_router)
router.include_router(academy_router)
router.include_router(assistant_router)
router.include_router(radar_router)
router.include_router(moderation_router)
router.include_router(maintenance_router)
