"""User profile schemas."""

from typing import Literal

from pydantic import BaseModel, Field, HttpUrl, field_validator


class UserUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    avatar_url: HttpUrl | None = None

    @field_validator("name")
    @classmethod
    def strip_name(cls, v: str | None) -> str | None:
        if v is None:
            return None
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Name must be at least 2 characters.")
        return cleaned


class UserRoleUpdateRequest(BaseModel):
    role: Literal["user", "admin"]
