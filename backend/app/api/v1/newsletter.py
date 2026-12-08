"""Enterprise newsletter subscription router."""

import math

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlmodel import Session, func, select

from app.core.deps import require_role
from app.core.rate_limit import limiter
from app.db.session import get_session
from app.models.newsletter import NewsletterSubscriber
from app.models.user import User, utcnow
from app.schemas.common import MessageResponse, PaginatedResponse
from app.schemas.newsletter import (
    NewsletterSubscribeRequest,
    NewsletterSubscriberResponse,
    NewsletterUnsubscribeRequest,
)

router = APIRouter(prefix="/newsletter", tags=["newsletter"])


@router.post("/subscribe", response_model=NewsletterSubscriberResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("10/minute")
def subscribe_newsletter(
    request: Request,
    payload: NewsletterSubscribeRequest,
    session: Session = Depends(get_session),
) -> NewsletterSubscriberResponse:
    """Subscribe (or reactivate) an email address for the enterprise newsletter."""
    if payload.website_hp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid form submission.",
        )

    existing = session.exec(
        select(NewsletterSubscriber).where(NewsletterSubscriber.email == payload.email)
    ).first()
    now = utcnow()
    if existing:
        if not existing.is_active:
            existing.is_active = True
            existing.subscribed_at = now
            existing.unsubscribed_at = None
            session.add(existing)
            session.commit()
            session.refresh(existing)
        return NewsletterSubscriberResponse.model_validate(existing)

    subscriber = NewsletterSubscriber(email=payload.email, is_active=True, subscribed_at=now)
    session.add(subscriber)
    session.commit()
    session.refresh(subscriber)
    return NewsletterSubscriberResponse.model_validate(subscriber)


@router.post("/unsubscribe", response_model=MessageResponse)
@limiter.limit("10/minute")
def unsubscribe_newsletter(
    request: Request,
    payload: NewsletterUnsubscribeRequest,
    session: Session = Depends(get_session),
) -> MessageResponse:
    """Unsubscribe an email address from the enterprise newsletter."""
    existing = session.exec(
        select(NewsletterSubscriber).where(NewsletterSubscriber.email == payload.email)
    ).first()
    if existing and existing.is_active:
        existing.is_active = False
        existing.unsubscribed_at = utcnow()
        session.add(existing)
        session.commit()
    return MessageResponse(message="You have been unsubscribed from the AIvontech newsletter.")


@router.get("", response_model=PaginatedResponse[NewsletterSubscriberResponse])
def list_subscribers(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    active_only: bool = Query(default=True),
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> PaginatedResponse[NewsletterSubscriberResponse]:
    """Admin-only paginated newsletter subscriber list."""
    query = select(NewsletterSubscriber)
    count_query = select(func.count()).select_from(NewsletterSubscriber)
    if active_only:
        query = query.where(NewsletterSubscriber.is_active == True)  # noqa: E712
        count_query = count_query.where(NewsletterSubscriber.is_active == True)  # noqa: E712

    total = session.exec(count_query).one()
    offset = (page - 1) * page_size
    rows = session.exec(
        query.order_by(NewsletterSubscriber.subscribed_at.desc()).offset(offset).limit(page_size)
    ).all()
    total_pages = max(1, math.ceil(total / page_size)) if total else 1
    return PaginatedResponse(
        items=[NewsletterSubscriberResponse.model_validate(row) for row in rows],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )
