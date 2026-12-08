"""Database engine and session management."""

from collections.abc import Generator

from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine
from sqlmodel import Session

from app.core.config import get_settings


def build_engine(database_url: str | None = None) -> Engine:
    """Create a SQLAlchemy/SQLModel engine tuned for Neon serverless Postgres or SQLite."""
    settings = get_settings()
    url = database_url or settings.sqlalchemy_database_url

    if url.startswith("sqlite"):
        return create_engine(
            url,
            echo=settings.DB_ECHO,
            connect_args={"check_same_thread": False},
        )

    return create_engine(
        url,
        echo=settings.DB_ECHO,
        pool_pre_ping=True,
        pool_size=settings.DB_POOL_SIZE,
        max_overflow=settings.DB_MAX_OVERFLOW,
        pool_recycle=settings.DB_POOL_RECYCLE,
        pool_timeout=30,
    )


engine = build_engine()


def get_session() -> Generator[Session, None, None]:
    """Yield a transactional SQLModel database session."""
    with Session(engine) as session:
        yield session


def check_database_ready() -> bool:
    """Verify database connectivity for /ready probe."""
    with Session(engine) as session:
        session.exec(text("SELECT 1"))
    return True
