"""User profile and admin user management router."""

import math
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, func, select

from app.core.deps import get_current_user, require_role
from app.db.session import get_session
from app.models.user import User, utcnow
from app.schemas.auth import UserPublic
from app.schemas.common import PaginatedResponse
from app.schemas.user import UserRoleUpdateRequest, UserUpdateRequest

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserPublic)
def get_my_profile(current_user: User = Depends(get_current_user)) -> UserPublic:
    """Return authenticated user profile."""
    return UserPublic.model_validate(current_user)


@router.patch("/me", response_model=UserPublic)
def update_my_profile(
    payload: UserUpdateRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> UserPublic:
    """Update authenticated user's display name or avatar URL."""
    if payload.name is not None:
        current_user.name = payload.name
    if payload.avatar_url is not None:
        current_user.avatar_url = str(payload.avatar_url)
    current_user.updated_at = utcnow()
    session.add(current_user)
    session.commit()
    session.refresh(current_user)
    return UserPublic.model_validate(current_user)


@router.get("", response_model=PaginatedResponse[UserPublic])
def list_users(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> PaginatedResponse[UserPublic]:
    """Admin-only paginated user directory."""
    total = session.exec(select(func.count()).select_from(User)).one()
    offset = (page - 1) * page_size
    users = session.exec(
        select(User).order_by(User.created_at.desc()).offset(offset).limit(page_size)
    ).all()
    total_pages = max(1, math.ceil(total / page_size)) if total else 1
    return PaginatedResponse(
        items=[UserPublic.model_validate(u) for u in users],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.patch("/{user_id}/role", response_model=UserPublic)
def update_user_role(
    user_id: uuid.UUID,
    payload: UserRoleUpdateRequest,
    current_admin: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> UserPublic:
    """Admin-only role assignment (roles can never be self-assigned via public signup)."""
    target = session.get(User, user_id)
    if target is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )
    if target.id == current_admin.id and payload.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Admins cannot remove their own admin role.",
        )
    target.role = payload.role
    target.updated_at = utcnow()
    session.add(target)
    session.commit()
    session.refresh(target)
    return UserPublic.model_validate(target)
