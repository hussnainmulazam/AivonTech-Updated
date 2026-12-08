"""Careers job postings and applications request/response schemas."""

from datetime import datetime
from typing import Literal
import uuid

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class JobPostingCreate(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    department: str = Field(min_length=2, max_length=100)
    location: str = Field(min_length=2, max_length=120)
    employment_type: str = Field(min_length=2, max_length=60)
    description: str = Field(min_length=10, max_length=5000)
    requirements: list[str] = Field(default_factory=list)
    responsibilities: list[str] = Field(default_factory=list)
    is_active: bool = True


class JobPostingUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=180)
    department: str | None = Field(default=None, min_length=2, max_length=100)
    location: str | None = Field(default=None, min_length=2, max_length=120)
    employment_type: str | None = Field(default=None, min_length=2, max_length=60)
    description: str | None = Field(default=None, min_length=10, max_length=5000)
    requirements: list[str] | None = None
    responsibilities: list[str] | None = None
    is_active: bool | None = None


class JobPostingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    department: str
    location: str
    employment_type: str
    description: str
    requirements: list[str]
    responsibilities: list[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime


class JobApplicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    job_id: uuid.UUID | None = None
    user_id: uuid.UUID | None = None
    first_name: str
    last_name: str
    email: EmailStr
    phone: str | None = None
    portfolio_url: str | None = None
    cover_letter: str | None = None
    resume_filename: str
    resume_mime_type: str
    resume_size_bytes: int
    status: str
    created_at: datetime
    updated_at: datetime


class JobApplicationStatusUpdate(BaseModel):
    status: Literal["submitted", "reviewing", "interview", "rejected", "offered"]
