from collections import defaultdict, deque
from time import monotonic


class InProcessRateLimiter:
    """Small single-process guard for optional provider calls; production needs shared storage."""

    def __init__(self, limit: int, window_seconds: float = 60.0) -> None:
        self.limit = limit
        self.window_seconds = window_seconds
        self._events: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        now = monotonic()
        if key not in self._events and len(self._events) >= 10_000:
            stale_keys = [
                existing_key
                for existing_key, timestamps in self._events.items()
                if not timestamps or now - timestamps[-1] >= self.window_seconds
            ]
            for stale_key in stale_keys:
                del self._events[stale_key]
            if len(self._events) >= 10_000:
                return False
        events = self._events[key]
        while events and now - events[0] >= self.window_seconds:
            events.popleft()
        if len(events) >= self.limit:
            return False
        events.append(now)
        return True
