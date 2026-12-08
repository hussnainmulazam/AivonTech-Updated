"""User, OAuthAccount, RefreshToken, and VerificationToken SQLModel tables."""

from datetime import datetime, timezone
import uuid

import sqlalchemy as sa
from sqlmodel import Field, Relationship, SQLModel


def utcnow() -> datetime:
    """Return current UTC timestamp."""
    return datetime.now(timezone.utc)


def ensure_utc(dt: datetime) -> datetime:
    """Ensure a datetime retrieved from the DB is timezone-aware UTC."""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


class User(SQLModel, table=True):
    """Application user account supporting password and OAuth authentication."""

    __tablename__ = "users"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, nullable=False)
    email: str = Field(
        sa_column=sa.Column(sa.String(320), unique=True, index=True, nullable=False)
    )
    name: str = Field(max_length=150, nullable=False)
    avatar_url: str | None = Field(default=None, max_length=1024)
    hashed_password: str | None = Field(default=None, max_length=512)
    is_active: bool = Field(default=True, nullable=False)
    is_verified: bool = Field(default=False, nullable=False)
    must_change_password: bool = Field(default=False, nullable=False)
    role: str = Field(default="user", max_length=32, nullable=False, index=True)
    created_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, index=True),
    )
    updated_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, onupdate=utcnow),
    )

    oauth_accounts: list["OAuthAccount"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    refresh_tokens: list["RefreshToken"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    verification_tokens: list["VerificationToken"] = Relationship(
        back_populates="user",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )


class OAuthAccount(SQLModel, table=True):
    """External OAuth 2.0 / OIDC provider identity linked to a User."""

    __tablename__ = "oauth_accounts"
    __table_args__ = (
        sa.UniqueConstraint("provider", "provider_user_id", name="uq_oauth_provider_user"),
    )

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, nullable=False)
    provider: str = Field(max_length=50, index=True, nullable=False)
    provider_user_id: str = Field(max_length=255, index=True, nullable=False)
    user_id: uuid.UUID = Field(
        sa_column=sa.Column(
            sa.Uuid,
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
        )
    )
    created_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, index=True),
    )

    user: User = Relationship(back_populates="oauth_accounts")


class RefreshToken(SQLModel, table=True):
    """Hashed rotating refresh token stored for session revocation and reuse detection."""

    __tablename__ = "refresh_tokens"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, nullable=False)
    user_id: uuid.UUID = Field(
        sa_column=sa.Column(
            sa.Uuid,
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
        )
    )
    family_id: uuid.UUID = Field(default_factory=uuid.uuid4, index=True, nullable=False)
    token_hash: str = Field(
        sa_column=sa.Column(sa.String(64), unique=True, index=True, nullable=False)
    )
    expires_at: datetime = Field(
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False)
    )
    revoked: bool = Field(default=False, nullable=False, index=True)
    revoked_at: datetime | None = Field(
        default=None,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=True),
    )
    replaced_by_id: uuid.UUID | None = Field(default=None, nullable=True)
    user_agent: str | None = Field(default=None, max_length=512)
    ip_address: str | None = Field(default=None, max_length=64)
    created_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, index=True),
    )

    user: User = Relationship(back_populates="refresh_tokens")


class VerificationToken(SQLModel, table=True):
    """Single-use hashed token for email verification and password reset."""

    __tablename__ = "verification_tokens"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, nullable=False)
    user_id: uuid.UUID = Field(
        sa_column=sa.Column(
            sa.Uuid,
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
        )
    )
    purpose: str = Field(max_length=32, index=True, nullable=False)
    token_hash: str = Field(
        sa_column=sa.Column(sa.String(64), unique=True, index=True, nullable=False)
    )
    expires_at: datetime = Field(
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False)
    )
    used_at: datetime | None = Field(
        default=None,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=True),
    )
    created_at: datetime = Field(
        default_factory=utcnow,
        sa_column=sa.Column(sa.DateTime(timezone=True), nullable=False, index=True),
    )

    user: User = Relationship(back_populates="verification_tokens")
