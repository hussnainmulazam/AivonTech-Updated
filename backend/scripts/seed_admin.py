"""Idempotent CLI script to seed the default admin account from environment variables."""

from __future__ import annotations

import argparse
from pathlib import Path
import sys

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from sqlmodel import Session, select

from app.core.config import get_settings
from app.core.security import hash_password
from app.db.session import engine
from app.models.user import User, utcnow


def _mask_email(email: str) -> str:
    local, _, domain = email.partition("@")
    if len(local) <= 2:
        return f"{local[:1]}***@{domain}"
    return f"{local[:2]}***@{domain}"


def seed_admin(session: Session, *, email: str, password: str, force: bool = False) -> str:
    """Create or (with --force) update the admin user idempotently using Argon2 hashing."""
    normalized_email = email.strip().lower()
    if not normalized_email or "@" not in normalized_email:
        raise ValueError("ADMIN_EMAIL must be a valid email address in environment configuration.")
    if not password:
        raise ValueError("ADMIN_PASSWORD must be non-empty in environment configuration.")

    existing = session.exec(select(User).where(User.email == normalized_email)).first()
    if existing is None:
        admin = User(
            email=normalized_email,
            name="Administrator",
            hashed_password=hash_password(password),
            is_active=True,
            is_verified=True,
            must_change_password=True,
            role="admin",
        )
        session.add(admin)
        session.commit()
        return "created"

    if not force:
        return "skipped"

    session.refresh(existing)
    existing.hashed_password = hash_password(password)
    existing.role = "admin"
    existing.is_active = True
    existing.is_verified = True
    existing.must_change_password = True
    existing.updated_at = utcnow()
    session.add(existing)
    session.commit()
    return "updated"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Seed default admin user from .env settings.")
    parser.add_argument(
        "--force",
        action="store_true",
        help="Update existing admin password hash, role, and must_change_password flag.",
    )
    args = parser.parse_args(argv)

    get_settings.cache_clear()
    settings = get_settings()
    if not settings.ADMIN_EMAIL or not settings.ADMIN_PASSWORD:
        print("Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env.", file=sys.stderr)
        return 1

    with Session(engine) as session:
        outcome = seed_admin(
            session,
            email=settings.ADMIN_EMAIL,
            password=settings.ADMIN_PASSWORD,
            force=args.force,
        )

    masked = _mask_email(settings.ADMIN_EMAIL.strip().lower())
    if outcome == "created":
        print(f"Created admin user ({masked}) with Argon2 hash and must_change_password=True.")
    elif outcome == "updated":
        print(f"Updated admin user ({masked}) with --force (Argon2 hash refreshed, must_change_password=True).")
    else:
        print(f"Admin user ({masked}) already exists; skipped (pass --force to update).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
