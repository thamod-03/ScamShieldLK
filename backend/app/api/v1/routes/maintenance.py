import secrets
from uuid import UUID

from fastapi import APIRouter, Header, HTTPException, Request, Response

from app.features.radar.evidence_storage import EvidenceStorageFailure, delete_report_evidence
from app.features.radar.store import (
    ReportStoreFailure,
    ReportStoreUnavailable,
    finalize_expired_evidence,
    list_expired_report_evidence,
)

router = APIRouter(prefix="/maintenance", tags=["maintenance"])


@router.post("/scamradar/evidence-cleanup")
async def cleanup_report_evidence(
    request: Request,
    response: Response,
    job_token: str | None = Header(default=None, alias="X-ScamShield-Job-Token"),
) -> dict[str, int]:
    response.headers["Cache-Control"] = "no-store"
    configured = request.app.state.settings.retention_job_token
    if configured is None or len(configured.get_secret_value()) < 32:
        raise HTTPException(status_code=503, detail="retention_cleanup_unavailable")
    expected = configured.get_secret_value()
    if not job_token or not secrets.compare_digest(job_token, expected):
        raise HTTPException(status_code=401, detail="unauthorized")
    settings = request.app.state.settings
    try:
        rows = await list_expired_report_evidence(settings)
        completed = 0
        for row in rows:
            report_id = UUID(str(row["report_id"]))
            path = str(row["evidence_path"])
            pending = row.get("report_status") == "evidence_pending"
            await delete_report_evidence(settings, path, missing_ok=True)
            await finalize_expired_evidence(report_id, path, pending, settings)
            completed += 1
        return {"evidence_objects_removed": completed}
    except (
        KeyError,
        ValueError,
        EvidenceStorageFailure,
        ReportStoreUnavailable,
        ReportStoreFailure,
    ):
        raise HTTPException(status_code=503, detail="retention_cleanup_unavailable") from None
