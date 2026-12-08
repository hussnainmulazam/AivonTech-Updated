"""Contact inquiries router with rate limiting, honeypot spam protection, and admin views."""

import math
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlmodel import Session, func, select

from app.core.deps import get_current_user, get_optional_user, require_role
from app.core.rate_limit import limiter
from app.db.session import get_session
from app.models.contact import ContactMessage
from app.models.user import User, utcnow
from app.schemas.common import PaginatedResponse
from app.schemas.contact import ContactCreateRequest, ContactResponse, ContactStatusUpdate

router = APIRouter(prefix="/contact", tags=["contact"])


@router.post("", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def submit_contact_message(
    request: Request,
    payload: ContactCreateRequest,
    session: Session = Depends(get_session),
    current_user: User | None = Depends(get_optional_user),
) -> ContactResponse:
    """Accept a project inquiry from /contact with honeypot and rate-limit protection."""
    if payload.website_hp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid form submission.",
        )

    inquiry = ContactMessage(
        user_id=current_user.id if current_user else None,
        full_name=payload.full_name,
        email=payload.email,
        phone=payload.phone.strip() if payload.phone else None,
        company=payload.company.strip() if payload.company else None,
        service_needed=payload.service_needed,
        estimated_budget=payload.estimated_budget.strip() if payload.estimated_budget else None,
        message=payload.message,
        status="new",
    )
    session.add(inquiry)
    session.commit()
    session.refresh(inquiry)
    return ContactResponse.model_validate(inquiry)


@router.get("/me", response_model=PaginatedResponse[ContactResponse])
def list_my_contact_messages(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> PaginatedResponse[ContactResponse]:
    """List inquiries submitted by the authenticated user (by user_id or matching email)."""
    condition = (ContactMessage.user_id == current_user.id) | (
        ContactMessage.email == current_user.email
    )
    total = session.exec(select(func.count()).select_from(ContactMessage).where(condition)).one()
    offset = (page - 1) * page_size
    rows = session.exec(
        select(ContactMessage)
        .where(condition)
        .order_by(ContactMessage.created_at.desc())
        .offset(offset)
        .limit(page_size)
    ).all()
    total_pages = max(1, math.ceil(total / page_size)) if total else 1
    return PaginatedResponse(
        items=[ContactResponse.model_validate(row) for row in rows],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("", response_model=PaginatedResponse[ContactResponse])
def list_all_contact_messages(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    status_filter: str | None = Query(default=None, alias="status"),
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> PaginatedResponse[ContactResponse]:
    """Admin-only paginated list of all inbound contact inquiries."""
    query = select(ContactMessage)
    count_query = select(func.count()).select_from(ContactMessage)
    if status_filter:
        query = query.where(ContactMessage.status == status_filter)
        count_query = count_query.where(ContactMessage.status == status_filter)

    total = session.exec(count_query).one()
    offset = (page - 1) * page_size
    rows = session.exec(
        query.order_by(ContactMessage.created_at.desc()).offset(offset).limit(page_size)
    ).all()
    total_pages = max(1, math.ceil(total / page_size)) if total else 1
    return PaginatedResponse(
        items=[ContactResponse.model_validate(row) for row in rows],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.patch("/{contact_id}", response_model=ContactResponse)
def update_contact_status(
    contact_id: uuid.UUID,
    payload: ContactStatusUpdate,
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> ContactResponse:
    """Admin-only status update for a contact inquiry."""
    inquiry = session.get(ContactMessage, contact_id)
    if not inquiry:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact inquiry not found.")
    inquiry.status = payload.status
    inquiry.updated_at = utcnow()
    session.add(inquiry)
    session.commit()
    session.refresh(inquiry)
    return ContactResponse.model_validate(inquiry)
