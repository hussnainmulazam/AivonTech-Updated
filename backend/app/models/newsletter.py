"""Newsletter subscriber SQLModel table."""

from datetime import datetime
import uuid

import sqlalchemy as sa
from sqlmodel import Field, SQLModel

from app.models.user import utcnow


class NewsletterSubscriber(SQLModel, table=True):
    """Enterprise newsletter subscriber record."""

    __tablename__ = "newsletter_subscribers"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, nullable=False)
    email: str = Field(
        sa_column=sa.Column(sa.String(320), unique=True, index=True, nullable=False)
    )
    is_active: bool = Field(default=True, nullable=False, index=True)
    subscribed_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, index=True),
    )
    unsubscribed_at: datetime | None = Field(
        default=None,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=True),
    )
