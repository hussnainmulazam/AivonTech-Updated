"""Careers job postings and applications request/response schemas."""

from datetime import datetime
import re
from typing import Literal
import uuid

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

JobStatus = Literal["draft", "active", "closed"]
ApplicationStatus = Literal["pending", "reviewed", "shortlisted", "rejected", "hired"]

_LEGACY_APP_STATUS_MAP: dict[str, ApplicationStatus] = {
    "pending": "pending",
    "submitted": "pending",
    "reviewed": "reviewed",
    "reviewing": "reviewed",
    "shortlisted": "shortlisted",
    "interview": "shortlisted",
    "rejected": "rejected",
    "hired": "hired",
    "offered": "hired",
}

_HTML_TAG_RE = re.compile(r"<[^>]+>")
_CTRL_CHAR_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")


def sanitize_text(value: str | None) -> str | None:
    """Strip unsafe control characters and HTML tags cleanly."""
    if value is None:
        return None
    cleaned = _CTRL_CHAR_RE.sub("", _HTML_TAG_RE.sub("", value)).strip()
    return cleaned


def normalize_string_list(value: object) -> list[str]:
    """Accept list[str] or newline/comma separated text and sanitize entries."""
    if value is None:
        return []
    if isinstance(value, str):
        raw_items = [line.strip(" -*\t") for line in re.split(r"\r?\n", value)]
    elif isinstance(value, list):
        raw_items = [str(item) for item in value]
    else:
        raise ValueError("Must be a list of strings or newline-separated lines.")

    cleaned: list[str] = []
    for item in raw_items:
        txt = sanitize_text(item)
        if txt:
            cleaned.append(txt[:500])
    return cleaned


def normalize_application_status(value: str | None) -> ApplicationStatus:
    """Normalize application status (supports canonical UI labels and legacy values)."""
    if not value:
        return "pending"
    key = value.strip().lower()
    if key in _LEGACY_APP_STATUS_MAP:
        return _LEGACY_APP_STATUS_MAP[key]
    raise ValueError("Status must be one of: Pending, Reviewed, Shortlisted, Rejected, Hired.")


class JobPostingCreate(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    company: str = Field(default="AivonTech", min_length=2, max_length=150)
    location: str = Field(min_length=2, max_length=120)
    type: str | None = Field(default=None, min_length=2, max_length=60)
    employment_type: str | None = Field(default=None, min_length=2, max_length=60)
    salary: str | None = Field(default=None, max_length=120)
    category: str | None = Field(default=None, min_length=2, max_length=100)
    department: str | None = Field(default=None, min_length=2, max_length=100)
    description: str = Field(min_length=10, max_length=5000)
    requirements: list[str] = Field(default_factory=list)
    responsibilities: list[str] = Field(default_factory=list)
    deadline: datetime | None = None
    status: JobStatus | None = None
    is_active: bool | None = None

    @field_validator("title", "company", "location", "description")
    @classmethod
    def sanitize_required_text(cls, v: str) -> str:
        cleaned = sanitize_text(v) or ""
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned

    @field_validator("salary", "type", "employment_type", "category", "department")
    @classmethod
    def sanitize_optional_text(cls, v: str | None) -> str | None:
        cleaned = sanitize_text(v)
        return cleaned if cleaned else None

    @field_validator("requirements", "responsibilities", mode="before")
    @classmethod
    def validate_lists(cls, v: object) -> list[str]:
        return normalize_string_list(v)

    @field_validator("status", mode="before")
    @classmethod
    def normalize_status(cls, v: object) -> str | None:
        if v is None or v == "":
            return None
        return str(v).strip().lower()

    @model_validator(mode="after")
    def resolve_aliases(self) -> "JobPostingCreate":
        resolved_type = self.type or self.employment_type
        if not resolved_type or len(resolved_type) < 2:
            raise ValueError("Job type (e.g. Full-Time, Contract, Internship) is required.")
        self.type = resolved_type
        self.employment_type = resolved_type

        resolved_category = self.category or self.department
        if not resolved_category or len(resolved_category) < 2:
            raise ValueError("Job category / department is required.")
        self.category = resolved_category
        self.department = resolved_category

        if self.status is None:
            if self.is_active is False:
                self.status = "closed"
            else:
                self.status = "active"
        self.is_active = self.status == "active"
        return self


class JobPostingUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=180)
    company: str | None = Field(default=None, min_length=2, max_length=150)
    location: str | None = Field(default=None, min_length=2, max_length=120)
    type: str | None = Field(default=None, min_length=2, max_length=60)
    employment_type: str | None = Field(default=None, min_length=2, max_length=60)
    salary: str | None = Field(default=None, max_length=120)
    category: str | None = Field(default=None, min_length=2, max_length=100)
    department: str | None = Field(default=None, min_length=2, max_length=100)
    description: str | None = Field(default=None, min_length=10, max_length=5000)
    requirements: list[str] | None = None
    responsibilities: list[str] | None = None
    deadline: datetime | None = None
    status: JobStatus | None = None
    is_active: bool | None = None

    @field_validator("title", "company", "location", "description", "salary", "type", "employment_type", "category", "department")
    @classmethod
    def sanitize_fields(cls, v: str | None) -> str | None:
        if v is None:
            return None
        cleaned = sanitize_text(v)
        return cleaned if cleaned else None

    @field_validator("requirements", "responsibilities", mode="before")
    @classmethod
    def validate_optional_lists(cls, v: object) -> list[str] | None:
        if v is None:
            return None
        return normalize_string_list(v)

    @field_validator("status", mode="before")
    @classmethod
    def normalize_status(cls, v: object) -> str | None:
        if v is None or v == "":
            return None
        return str(v).strip().lower()


class JobPostingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    company: str = "AivonTech"
    category: str
    department: str
    location: str
    type: str
    employment_type: str
    salary: str | None = None
    description: str
    requirements: list[str]
    responsibilities: list[str]
    deadline: datetime | None = None
    status: str = "active"
    is_active: bool
    deleted_at: datetime | None = None
    applications_count: int = 0
    created_at: datetime
    updated_at: datetime


class JobApplicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    job_id: uuid.UUID | None = None
    job_title: str = "General Application"
    user_id: uuid.UUID | None = None
    first_name: str
    last_name: str
    applicant_name: str
    email: EmailStr
    phone: str | None = None
    portfolio_url: str | None = None
    cover_letter: str | None = None
    resume_filename: str
    resume_mime_type: str
    resume_size_bytes: int
    status: ApplicationStatus
    admin_notes: str | None = None
    created_at: datetime
    updated_at: datetime


class JobApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus | None = None
    admin_notes: str | None = Field(default=None, max_length=5000)

    @field_validator("status", mode="before")
    @classmethod
    def parse_status(cls, v: object) -> ApplicationStatus | None:
        if v is None or v == "":
            return None
        return normalize_application_status(str(v))

    @field_validator("admin_notes")
    @classmethod
    def clean_notes(cls, v: str | None) -> str | None:
        return sanitize_text(v)


class JobListData(BaseModel):
    items: list[JobPostingResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class ApplicationListData(BaseModel):
    items: list[JobApplicationResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
    status_counts: dict[str, int]


class AdminOverviewData(BaseModel):
    users_count: int
    contacts_count: int
    subscribers_count: int
    jobs_total: int
    jobs_by_status: dict[str, int]
    applications_total: int
    applications_by_status: dict[str, int]
    top_jobs: list[JobPostingResponse]
