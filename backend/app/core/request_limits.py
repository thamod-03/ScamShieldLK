import asyncio

from starlette.types import ASGIApp, Message, Receive, Scope, Send


class ReportBodyLimitMiddleware:
    """Bound screenshot, report, and moderator request bodies before parsing."""

    def __init__(
        self,
        app: ASGIApp,
        max_bytes: int = 16_384,
        image_concurrency: int = 2,
    ) -> None:
        self.app = app
        self.max_bytes = max_bytes
        self.image_slots = asyncio.Semaphore(image_concurrency)

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http" or scope.get("method") != "POST":
            await self.app(scope, receive, send)
            return
        path = scope.get("path", "")
        max_bytes = 7_200_000 if path == "/api/v1/reports" else (
            5 * 1024 * 1024 if path == "/api/v1/analyses/image" else (
                12_288 if path == "/api/v1/moderation/alerts/publish" else (
                    1024 * 1024 if path == "/api/v1/assistant/review/sources" else (
                    4_096 if (
                        path.startswith("/api/v1/moderation/reports/")
                        and path.endswith("/decision")
                        or path.startswith("/api/v1/moderation/alerts/")
                        and path.endswith("/decision")
                        or path == "/api/v1/assistant/sources/search"
                        or path == "/api/v1/assistant/answers"
                        or path == "/api/v1/assistant/review/sources"
                        or path.startswith("/api/v1/assistant/review/sources/")
                    ) else None
                    )
                )
            )
        )
        if max_bytes is None:
            await self.app(scope, receive, send)
            return

        is_image_request = path == "/api/v1/analyses/image"
        if is_image_request:
            try:
                await asyncio.wait_for(self.image_slots.acquire(), timeout=0.1)
            except TimeoutError:
                payload = b'{"error":"image_analysis_busy","detail":"Screenshot analysis is busy."}'
                await send({
                    "type": "http.response.start",
                    "status": 503,
                    "headers": [
                        (b"content-type", b"application/json"),
                        (b"cache-control", b"no-store"),
                        (b"content-length", str(len(payload)).encode("ascii")),
                    ],
                })
                await send({"type": "http.response.body", "body": payload})
                return

        messages: list[Message] = []
        received = 0
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                if is_image_request:
                    self.image_slots.release()
                return
            received += len(message.get("body", b""))
            if received > max_bytes:
                detail = (
                    b"Image exceeds the 5 MiB limit." if path == "/api/v1/analyses/image"
                    else b"Report request is too large." if path == "/api/v1/reports"
                    else b"Request is too large."
                )
                payload = b'{"error":"request_too_large","detail":"' + detail + b'"}'
                await send({
                    "type": "http.response.start",
                    "status": 413,
                    "headers": [
                        (b"content-type", b"application/json"),
                        (b"cache-control", b"no-store"),
                        (b"content-length", str(len(payload)).encode("ascii")),
                    ],
                })
                await send({"type": "http.response.body", "body": payload})
                if is_image_request:
                    self.image_slots.release()
                return
            messages.append(message)
            if not message.get("more_body", False):
                break

        index = 0

        async def replay() -> Message:
            nonlocal index
            if index < len(messages):
                message = messages[index]
                index += 1
                return message
            return await receive()

        try:
            await self.app(scope, replay, send)
        finally:
            if is_image_request:
                self.image_slots.release()
