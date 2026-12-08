"""Rate limiting setup using slowapi and failed-login tracking."""

from collections import defaultdict, deque
import threading
import time

from fastapi import HTTPException, Request, status
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from app.core.config import get_settings

MAX_FAILED_LOGIN_ATTEMPTS = 5
FAILED_LOGIN_WINDOW_SECONDS = 15 * 60


class LoginAttemptTracker:
    """In-memory sliding-window tracker for failed login attempts per IP and email."""

    def __init__(
        self,
        *,
        max_attempts: int = MAX_FAILED_LOGIN_ATTEMPTS,
        window_seconds: int = FAILED_LOGIN_WINDOW_SECONDS,
    ) -> None:
        self.max_attempts = max_attempts
        self.window_seconds = window_seconds
        self._attempts: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def _keys(self, ip: str | None, email: str) -> list[str]:
        normalized_email = email.strip().lower()
        keys = [f"email:{normalized_email}"]
        if ip:
            keys.append(f"ip:{ip}")
        return keys

    def _prune(self, bucket: deque[float], now: float) -> None:
        cutoff = now - self.window_seconds
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()

    def ensure_not_locked(self, ip: str | None, email: str) -> None:
        now = time.monotonic()
        with self._lock:
            for key in self._keys(ip, email):
                bucket = self._attempts.get(key)
                if not bucket:
                    continue
                self._prune(bucket, now)
                if len(bucket) >= self.max_attempts:
                    raise HTTPException(
                        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                        detail="Too many failed login attempts. Please wait 15 minutes and try again.",
                        headers={"Retry-After": str(self.window_seconds)},
                    )

    def record_failure(self, ip: str | None, email: str) -> None:
        now = time.monotonic()
        with self._lock:
            for key in self._keys(ip, email):
                bucket = self._attempts[key]
                self._prune(bucket, now)
                bucket.append(now)

    def clear(self, ip: str | None, email: str) -> None:
        with self._lock:
            for key in self._keys(ip, email):
                self._attempts.pop(key, None)

    def reset(self) -> None:
        with self._lock:
            self._attempts.clear()


login_tracker = LoginAttemptTracker()


def _get_client_ip(request: Request) -> str:
    """Extract client IP honoring reverse-proxy X-Forwarded-For headers."""
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    return get_remote_address(request)


settings = get_settings()

limiter = Limiter(
    key_func=_get_client_ip,
    storage_uri=settings.RATE_LIMIT_STORAGE_URI,
    default_limits=["120/minute"],
)


async def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    """Return consistent JSON error structure on HTTP 429."""
    msg = "Too many requests. Please slow down and try again shortly."
    details = str(exc.detail) if exc.detail else None
    return JSONResponse(
        status_code=429,
        content={
            "success": False,
            "message": msg,
            "data": None,
            "errors": details,
            "error": {
                "code": "rate_limit_exceeded",
                "message": msg,
                "details": details,
            },
        },
        headers={"Retry-After": "60"},
    )
