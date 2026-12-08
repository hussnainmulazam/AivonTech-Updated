"""Careers JobPosting and JobApplication SQLModel tables."""

from datetime import datetime
import uuid

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, Relationship, SQLModel

from app.models.user import utcnow

_JSON_LIST_TYPE = sa.JSON().with_variant(JSONB(), "postgresql")


class JobPosting(SQLModel, table=True):
    """Open career position displayed on /careers."""

    __tablename__ = "job_postings"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, nullable=False)
    title: str = Field(max_length=180, index=True, nullable=False)
    department: str = Field(max_length=100, index=True, nullable=False)
    location: str = Field(max_length=120, nullable=False)
    employment_type: str = Field(max_length=60, nullable=False)
    description: str = Field(sa_column=sa.Column(sa.Text, nullable=False))
    requirements: list[str] = Field(
        default_factory=list,
        sa_column=sa.Column(_JSON_LIST_TYPE, nullable=False),
    )
    responsibilities: list[str] = Field(
        default_factory=list,
        sa_column=sa.Column(_JSON_LIST_TYPE, nullable=False),
    )
    is_active: bool = Field(default=True, nullable=False, index=True)
    created_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, index=True),
    )
    updated_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, onupdate=utcnow),
    )

    applications: list["JobApplication"] = Relationship(back_populates="job")


class JobApplication(SQLModel, table=True):
    """Candidate application submitted for a JobPosting (or general application)."""

    __tablename__ = "job_applications"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, nullable=False)
    job_id: uuid.UUID | None = Field(
        default=None,
        sa_column=sa.Column(
            sa.Uuid,
            sa.ForeignKey("job_postings.id", ondelete="SET NULL"),
            nullable=True,
            index=True,
        ),
    )
    user_id: uuid.UUID | None = Field(
        default=None,
        sa_column=sa.Column(
            sa.Uuid,
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
            index=True,
        ),
    )
    first_name: str = Field(max_length=100, nullable=False)
    last_name: str = Field(max_length=100, nullable=False)
    email: str = Field(max_length=320, index=True, nullable=False)
    phone: str | None = Field(default=None, max_length=40)
    portfolio_url: str | None = Field(default=None, max_length=512)
    cover_letter: str | None = Field(default=None, sa_column=sa.Column(sa.Text, nullable=True))
    resume_filename: str = Field(max_length=255, nullable=False)
    resume_path: str = Field(max_length=512, nullable=False)
    resume_mime_type: str = Field(max_length=120, nullable=False)
    resume_size_bytes: int = Field(nullable=False)
    status: str = Field(default="submitted", max_length=32, nullable=False, index=True)
    created_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, index=True),
    )
    updated_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, onupdate=utcnow),
    )

    job: JobPosting | None = Relationship(back_populates="applications")
