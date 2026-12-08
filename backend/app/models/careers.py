"""Careers JobPosting, JobApplication, and JobApplicationFile SQLModel tables."""

from datetime import datetime
from typing import Optional
import uuid

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, Relationship, SQLModel

from app.models.user import utcnow

_JSON_LIST_TYPE = sa.JSON().with_variant(JSONB(), "postgresql")


class JobPosting(SQLModel, table=True):
    """Open or managed career position."""

    __tablename__ = "job_postings"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, nullable=False)
    title: str = Field(max_length=180, index=True, nullable=False)
    company: str = Field(default="AivonTech", max_length=150, nullable=False)
    category: str = Field(default="Engineering", max_length=100, index=True, nullable=False)
    department: str = Field(max_length=100, index=True, nullable=False)
    location: str = Field(max_length=120, nullable=False)
    employment_type: str = Field(max_length=60, nullable=False)
    salary: str | None = Field(default=None, max_length=120)
    description: str = Field(sa_column=sa.Column(sa.Text, nullable=False))
    requirements: list[str] = Field(
        default_factory=list,
        sa_column=sa.Column(_JSON_LIST_TYPE, nullable=False),
    )
    responsibilities: list[str] = Field(
        default_factory=list,
        sa_column=sa.Column(_JSON_LIST_TYPE, nullable=False),
    )
    deadline: datetime | None = Field(
        default=None,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=True),
    )
    status: str = Field(default="active", max_length=24, nullable=False, index=True)
    is_active: bool = Field(default=True, nullable=False, index=True)
    deleted_at: datetime | None = Field(
        default=None,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=True, index=True),
    )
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
    job_title_snapshot: str | None = Field(default=None, max_length=180)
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
    status: str = Field(default="pending", max_length=32, nullable=False, index=True)
    admin_notes: str | None = Field(default=None, sa_column=sa.Column(sa.Text, nullable=True))
    created_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, index=True),
    )
    updated_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, onupdate=utcnow),
    )

    job: Optional[JobPosting] = Relationship(back_populates="applications")
    file_record: Optional["JobApplicationFile"] = Relationship(
        back_populates="application",
        sa_relationship_kwargs={"uselist": False, "cascade": "all, delete-orphan"},
    )


class JobApplicationFile(SQLModel, table=True):
    """Persistent binary backup for candidate resume uploads (supports serverless read-only FS)."""

    __tablename__ = "job_application_files"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, nullable=False)
    application_id: uuid.UUID = Field(
        sa_column=sa.Column(
            sa.Uuid,
            sa.ForeignKey("job_applications.id", ondelete="CASCADE"),
            nullable=False,
            unique=True,
            index=True,
        ),
    )
    content: bytes = Field(sa_column=sa.Column(sa.LargeBinary, nullable=False))
    created_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False),
    )

    application: Optional[JobApplication] = Relationship(back_populates="file_record")
