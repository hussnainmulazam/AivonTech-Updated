"""Contact inquiry SQLModel table."""

from datetime import datetime
import uuid

import sqlalchemy as sa
from sqlmodel import Field, SQLModel

from app.models.user import utcnow


class ContactMessage(SQLModel, table=True):
    """Inbound project inquiry / contact message from the Contact page."""

    __tablename__ = "contact_messages"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, nullable=False)
    user_id: uuid.UUID | None = Field(
        default=None,
        sa_column=sa.Column(
            sa.Uuid,
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
            index=True,
        ),
    )
    full_name: str = Field(max_length=150, nullable=False)
    email: str = Field(max_length=320, index=True, nullable=False)
    phone: str | None = Field(default=None, max_length=40)
    company: str | None = Field(default=None, max_length=150)
    service_needed: str = Field(max_length=120, nullable=False)
    estimated_budget: str | None = Field(default=None, max_length=60)
    message: str = Field(sa_column=sa.Column(sa.Text, nullable=False))
    status: str = Field(default="new", max_length=32, nullable=False, index=True)
    created_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, index=True),
    )
    updated_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, onupdate=utcnow),
    )
