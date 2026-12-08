"""Import all SQLModel table models so SQLModel.metadata registers them for Alembic."""

from sqlmodel import SQLModel

from app.models import (  # noqa: F401
    ChatMessage,
    ChatSession,
    ContactMessage,
    JobApplication,
    JobApplicationFile,
    JobPosting,
    NewsletterSubscriber,
    OAuthAccount,
    RefreshToken,
    User,
    VerificationToken,
)

target_metadata = SQLModel.metadata
