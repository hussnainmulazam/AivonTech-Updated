"""Contact inquiry request/response schemas."""

from datetime import datetime
from typing import Literal
import uuid

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class ContactCreateRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=40)
    company: str | None = Field(default=None, max_length=150)
    service_needed: str = Field(min_length=2, max_length=120)
    estimated_budget: str | None = Field(default=None, max_length=60)
    message: str = Field(min_length=10, max_length=5000)
    # Honeypot field: must remain empty for legitimate human submissions
    website_hp: str | None = Field(default=None, max_length=255)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: EmailStr) -> str:
        return str(v).strip().lower()

    @field_validator("full_name", "service_needed", "message")
    @classmethod
    def strip_required(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class ContactResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID | None = None
    full_name: str
    email: EmailStr
    phone: str | None = None
    company: str | None = None
    service_needed: str
    estimated_budget: str | None = None
    message: str
    status: str
    created_at: datetime
    updated_at: datetime


class ContactStatusUpdate(BaseModel):
    status: Literal["new", "in_review", "contacted", "closed"]
