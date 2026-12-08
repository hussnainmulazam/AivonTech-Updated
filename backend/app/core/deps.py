"""FastAPI dependencies for database sessions, authentication, and RBAC."""

from collections.abc import Callable
import uuid

from fastapi import Depends, HTTPException, Request, status
import jwt
from sqlmodel import Session

from app.core.config import get_settings
from app.core.security import decode_access_token
from app.db.session import get_session
from app.models.user import User


def _extract_access_token(request: Request) -> str | None:
    """Read JWT access token from HttpOnly cookie or Authorization Bearer header."""
    settings = get_settings()
    token = request.cookies.get(settings.ACCESS_COOKIE_NAME)
    if token:
        return token

    auth_header = request.headers.get("authorization")
    if auth_header and auth_header.lower().startswith("bearer "):
        return auth_header[7:].strip() or None
    return None


def get_optional_user(
    request: Request,
    session: Session = Depends(get_session),
) -> User | None:
    """Return the authenticated active User if a valid access token is present, else None."""
    token = _extract_access_token(request)
    if not token:
        return None

    try:
        payload = decode_access_token(token)
        user_id = uuid.UUID(str(payload["sub"]))
    except (jwt.PyJWTError, ValueError, KeyError):
        return None

    user = session.get(User, user_id)
    if not user or not user.is_active:
        return None
    return user


def get_current_user(
    request: Request,
    session: Session = Depends(get_session),
) -> User:
    """Require an authenticated, active User or raise 401."""
    token = _extract_access_token(request)
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication required.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise credentials_exception

    try:
        payload = decode_access_token(token)
        user_id = uuid.UUID(str(payload["sub"]))
    except (jwt.PyJWTError, ValueError, KeyError) as exc:
        raise credentials_exception from exc

    user = session.get(User, user_id)
    if not user or not user.is_active:
        raise credentials_exception
    return user


def require_verified(current_user: User = Depends(get_current_user)) -> User:
    """Require the authenticated user to have verified their email address."""
    if not current_user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email verification is required to perform this action.",
        )
    return current_user


def require_role(*roles: str) -> Callable[[User], User]:
    """Dependency factory enforcing that current_user holds one of the given roles."""

    def _role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions.",
            )
        return current_user

    return _role_checker
