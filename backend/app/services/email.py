"""Pluggable transactional email service supporting Console, Resend, and SMTP."""

from email.message import EmailMessage
import html
import logging
import smtplib
from typing import Protocol

import httpx

from app.core.config import Settings, get_settings

logger = logging.getLogger(__name__)


class EmailSender(Protocol):
    async def send_email(self, *, to_email: str, subject: str, html_body: str, text_body: str) -> None: ...


class ConsoleEmailSender:
    """Development email sender that logs emails instead of sending over network."""

    async def send_email(self, *, to_email: str, subject: str, html_body: str, text_body: str) -> None:
        logger.info(
            "ConsoleEmailSender dispatched email",
            extra={
                "extra_data": {
                    "to": to_email,
                    "subject": subject,
                    "text_body": text_body,
                }
            },
        )


class ResendEmailSender:
    """Transactional email sender using the Resend HTTP API."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    async def send_email(self, *, to_email: str, subject: str, html_body: str, text_body: str) -> None:
        if not self._settings.RESEND_API_KEY:
            raise RuntimeError("RESEND_API_KEY must be configured when EMAIL_PROVIDER=resend.")

        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                "https://api.resend.com/emails",
                headers={
                    "Authorization": f"Bearer {self._settings.RESEND_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "from": f"{self._settings.EMAIL_FROM_NAME} <{self._settings.EMAIL_FROM}>",
                    "to": [to_email],
                    "subject": subject,
                    "html": html_body,
                    "text": text_body,
                },
            )
            response.raise_for_status()


class SmtpEmailSender:
    """Transactional email sender using standard SMTP (with optional STARTTLS)."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    async def send_email(self, *, to_email: str, subject: str, html_body: str, text_body: str) -> None:
        if not self._settings.SMTP_HOST:
            raise RuntimeError("SMTP_HOST must be configured when EMAIL_PROVIDER=smtp.")

        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = f"{self._settings.EMAIL_FROM_NAME} <{self._settings.EMAIL_FROM}>"
        msg["To"] = to_email
        msg.set_content(text_body)
        msg.add_alternative(html_body, subtype="html")

        with smtplib.SMTP(self._settings.SMTP_HOST, self._settings.SMTP_PORT, timeout=15) as server:
            if self._settings.SMTP_USE_TLS:
                server.starttls()
            if self._settings.SMTP_USERNAME and self._settings.SMTP_PASSWORD:
                server.login(self._settings.SMTP_USERNAME, self._settings.SMTP_PASSWORD)
            server.send_message(msg)


def get_email_sender(settings: Settings | None = None) -> EmailSender:
    """Factory returning the configured email backend."""
    cfg = settings or get_settings()
    if cfg.EMAIL_PROVIDER == "resend":
        return ResendEmailSender(cfg)
    if cfg.EMAIL_PROVIDER == "smtp":
        return SmtpEmailSender(cfg)
    return ConsoleEmailSender()


async def send_verification_email(*, to_email: str, name: str, token: str) -> None:
    """Send an email verification link valid for 1 hour."""
    settings = get_settings()
    verify_url = f"{settings.FRONTEND_URL.rstrip('/')}/verify-email?token={token}"
    safe_name = html.escape(name)
    safe_url = html.escape(verify_url)

    subject = "Verify your AIvontech account"
    text_body = (
        f"Hi {name},\n\n"
        f"Verify your email address by visiting the link below (valid for 1 hour):\n"
        f"{verify_url}\n\n"
        "If you did not create an AIvontech account, you can ignore this email.\n"
    )
    html_body = (
        f"<p>Hi {safe_name},</p>"
        "<p>Please verify your email address by clicking the link below (valid for 1 hour):</p>"
        f'<p><a href="{safe_url}">Verify Email Address</a></p>'
        "<p>If you did not create an AIvontech account, you can ignore this email.</p>"
    )
    await get_email_sender(settings).send_email(
        to_email=to_email,
        subject=subject,
        html_body=html_body,
        text_body=text_body,
    )


async def send_password_reset_email(*, to_email: str, name: str, token: str) -> None:
    """Send a password reset link valid for 1 hour."""
    settings = get_settings()
    reset_url = f"{settings.FRONTEND_URL.rstrip('/')}/reset-password?token={token}"
    safe_name = html.escape(name)
    safe_url = html.escape(reset_url)

    subject = "Reset your AIvontech password"
    text_body = (
        f"Hi {name},\n\n"
        f"Reset your password using the link below (valid for 1 hour):\n"
        f"{reset_url}\n\n"
        "If you did not request a password reset, please ignore this email.\n"
    )
    html_body = (
        f"<p>Hi {safe_name},</p>"
        "<p>Reset your password by clicking the link below (valid for 1 hour):</p>"
        f'<p><a href="{safe_url}">Reset Password</a></p>'
        "<p>If you did not request a password reset, please ignore this email.</p>"
    )
    await get_email_sender(settings).send_email(
        to_email=to_email,
        subject=subject,
        html_body=html_body,
        text_body=text_body,
    )
