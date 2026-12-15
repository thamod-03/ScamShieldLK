import asyncio
import json
import re
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import HTTPRedirectHandler, Request, build_opener
from uuid import UUID

from app.core.config import Settings

BUCKET = "report-evidence"
_MAX_RESPONSE_BYTES = 16_384
_PATH_PATTERN = re.compile(r"^reports/([0-9a-f-]{36})\.png$")


class EvidenceStorageFailure(Exception):
    pass


class _RejectRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def report_evidence_path(report_id: UUID) -> str:
    return f"reports/{report_id}.png"


def _validated_path(path: str) -> str:
    match = _PATH_PATTERN.fullmatch(path)
    if not match:
        raise EvidenceStorageFailure
    try:
        UUID(match.group(1))
    except ValueError:
        raise EvidenceStorageFailure from None
    return path


def _storage_request(
    settings: Settings,
    path: str,
    *,
    method: str,
    body: bytes | None = None,
    content_type: str | None = None,
    missing_ok: bool = False,
    signed: bool = False,
) -> object:
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise EvidenceStorageFailure
    key = settings.supabase_service_role_key
    headers = {"apikey": key, "Authorization": f"Bearer {key}", "Accept": "application/json"}
    if content_type:
        headers["Content-Type"] = content_type
    encoded_path = quote(_validated_path(path), safe="/")
    endpoint = "sign/" if signed else ""
    if method == "DELETE":
        object_url = f"{settings.supabase_url.rstrip('/')}/storage/v1/object/{BUCKET}"
    else:
        object_url = (
            f"{settings.supabase_url.rstrip('/')}/storage/v1/object/"
            f"{endpoint}{BUCKET}/{encoded_path}"
        )
    request = Request(
        object_url,
        data=body,
        headers=headers,
        method=method,
    )
    try:
        with build_opener(_RejectRedirects).open(
            request,
            timeout=settings.report_storage_timeout_seconds,
        ) as response:
            raw = response.read(_MAX_RESPONSE_BYTES + 1)
            if len(raw) > _MAX_RESPONSE_BYTES:
                raise EvidenceStorageFailure
            if not raw:
                return None
            try:
                return json.loads(raw)
            except ValueError:
                raise EvidenceStorageFailure from None
    except HTTPError as error:
        if missing_ok and error.code in (400, 404):
            return None
        raise EvidenceStorageFailure from None
    except (URLError, TimeoutError, OSError):
        raise EvidenceStorageFailure from None


def _upload_sync(settings: Settings, path: str, png_bytes: bytes) -> None:
    if not png_bytes or len(png_bytes) > 5 * 1024 * 1024:
        raise EvidenceStorageFailure
    _storage_request(
        settings,
        path,
        method="POST",
        body=png_bytes,
        content_type="image/png",
    )


async def upload_report_evidence(settings: Settings, path: str, png_bytes: bytes) -> None:
    await asyncio.to_thread(_upload_sync, settings, path, png_bytes)


def _delete_sync(settings: Settings, path: str, missing_ok: bool) -> None:
    body = json.dumps({"prefixes": [_validated_path(path)]}, separators=(",", ":")).encode()
    # Storage removes one or more paths from the bucket-level endpoint.
    _storage_request(
        settings,
        path,
        method="DELETE",
        body=body,
        content_type="application/json",
        missing_ok=missing_ok,
    )


async def delete_report_evidence(
    settings: Settings,
    path: str,
    *,
    missing_ok: bool = False,
) -> None:
    await asyncio.to_thread(_delete_sync, settings, path, missing_ok)


def _signed_url_sync(settings: Settings, path: str, expires_in_seconds: int) -> str:
    body = json.dumps({"expiresIn": expires_in_seconds}, separators=(",", ":")).encode()
    # POST /object/sign/{bucket}/{path} creates a signed URL. Without signed=True this would
    # hit the upload endpoint, which Storage rejects as a duplicate of the stored evidence.
    result = _storage_request(
        settings,
        path,
        method="POST",
        body=body,
        content_type="application/json",
        signed=True,
    )
    if not isinstance(result, dict):
        raise EvidenceStorageFailure
    signed_path = result.get("signedURL")
    expected_prefix = f"/object/sign/{BUCKET}/"
    if not isinstance(signed_path, str) or not signed_path.startswith(expected_prefix):
        raise EvidenceStorageFailure
    return settings.supabase_url.rstrip("/") + "/storage/v1" + signed_path


async def create_report_evidence_url(settings: Settings, path: str) -> str:
    return await asyncio.to_thread(_signed_url_sync, settings, path, 60)
