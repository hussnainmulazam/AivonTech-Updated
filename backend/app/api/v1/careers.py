"""Careers router: public job postings, validated candidate applications, and resume downloads."""

import math
from urllib.parse import quote
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, Response, status, UploadFile
from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlmodel import Session, func, select

from app.core.deps import get_current_user, get_optional_user, require_role
from app.core.rate_limit import limiter
from app.db.session import get_session
from app.models.careers import JobApplication, JobApplicationFile, JobPosting
from app.models.user import User
from app.schemas.careers import (
    JobApplicationResponse,
    JobApplicationStatusUpdate,
    JobPostingCreate,
    JobPostingResponse,
    JobPostingUpdate,
    sanitize_text,
)
from app.schemas.common import MessageResponse, PaginatedResponse
from app.services.careers_service import (
    create_job_posting,
    get_job_or_404,
    list_admin_applications,
    list_jobs,
    serialize_application,
    serialize_job,
    soft_delete_job_posting,
    update_application_admin,
    update_job_posting,
)
from app.services.storage import load_resume_bytes, save_resume_upload

router = APIRouter(prefix="/careers", tags=["careers"])
_email_adapter = TypeAdapter(EmailStr)


def _stream_resume_response(
    session: Session,
    application: JobApplication,
    *,
    inline: bool = False,
) -> Response:
    """Return PDF/DOC/DOCX bytes with safe Content-Disposition headers."""
    data = load_resume_bytes(session, application)
    if data is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume file not found.")

    disposition = "inline" if inline else "attachment"
    encoded_name = quote(application.resume_filename)
    headers = {
        "Content-Disposition": f"{disposition}; filename=\"{application.resume_filename}\"; filename*=UTF-8''{encoded_name}",
        "X-Content-Type-Options": "nosniff",
    }
    return Response(content=data, media_type=application.resume_mime_type, headers=headers)


@router.get("/jobs", response_model=PaginatedResponse[JobPostingResponse])
def list_public_jobs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    department: str | None = Query(default=None),
    category: str | None = Query(default=None),
    include_inactive: bool = Query(default=False),
    session: Session = Depends(get_session),
) -> PaginatedResponse[JobPostingResponse]:
    """List open job postings (paginated, excluding soft-deleted records)."""
    data = list_jobs(
        session,
        page=page,
        page_size=page_size,
        department=department,
        category=category,
        include_inactive=include_inactive,
    )
    return PaginatedResponse(
        items=data.items,
        total=data.total,
        page=data.page,
        page_size=data.page_size,
        total_pages=data.total_pages,
    )


@router.get("/jobs/{job_id}", response_model=JobPostingResponse)
def get_job(job_id: uuid.UUID, session: Session = Depends(get_session)) -> JobPostingResponse:
    """Get a single non-deleted job posting by ID."""
    job = get_job_or_404(session, job_id)
    return serialize_job(job)


@router.post("/jobs", response_model=JobPostingResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    payload: JobPostingCreate,
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> JobPostingResponse:
    """Admin-only creation of a job posting."""
    return create_job_posting(session, payload)


@router.patch("/jobs/{job_id}", response_model=JobPostingResponse)
def update_job(
    job_id: uuid.UUID,
    payload: JobPostingUpdate,
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> JobPostingResponse:
    """Admin-only update of a job posting."""
    return update_job_posting(session, job_id=job_id, payload=payload)


@router.delete("/jobs/{job_id}", response_model=MessageResponse)
def delete_job(
    job_id: uuid.UUID,
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> MessageResponse:
    """Admin-only soft deletion of a job posting (preserves linked applications)."""
    soft_delete_job_posting(session, job_id=job_id)
    return MessageResponse(message="Job posting deleted.")


@router.post("/applications", response_model=JobApplicationResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
async def submit_job_application(
    request: Request,
    first_name: str = Form(..., min_length=1, max_length=100),
    last_name: str = Form(..., min_length=1, max_length=100),
    email: str = Form(..., max_length=320),
    job_id: str | None = Form(default=None),
    phone: str | None = Form(default=None, max_length=40),
    portfolio_url: str | None = Form(default=None, max_length=512),
    cover_letter: str | None = Form(default=None, max_length=5000),
    website_hp: str | None = Form(default=None, max_length=255),
    resume: UploadFile = File(...),
    session: Session = Depends(get_session),
    current_user: User | None = Depends(get_optional_user),
) -> JobApplicationResponse:
    """Submit a job application with PDF/DOC/DOCX resume upload (rate-limited + honeypot)."""
    if website_hp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid form submission.",
        )

    clean_first = sanitize_text(first_name) or ""
    clean_last = sanitize_text(last_name) or ""
    if not clean_first or not clean_last:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="First and last name are required.",
        )

    try:
        normalized_email = str(_email_adapter.validate_python(email.strip().lower()))
    except ValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Please provide a valid email address.",
        ) from exc

    parsed_job_id: uuid.UUID | None = None
    snapshot_title = "General Application"
    if job_id and job_id.strip():
        try:
            parsed_job_id = uuid.UUID(job_id.strip())
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Invalid job_id format.",
            ) from exc
        job = session.get(JobPosting, parsed_job_id)
        if not job or job.deleted_at is not None or not job.is_active or job.status != "active":
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Selected job posting is no longer available.",
            )
        snapshot_title = job.title

    clean_portfolio = portfolio_url.strip() if portfolio_url and portfolio_url.strip() else None
    if clean_portfolio and not (clean_portfolio.startswith("https://") or clean_portfolio.startswith("http://")):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="LinkedIn / Portfolio URL must start with http:// or https://.",
        )

    filename, stored_path, mime_type, size_bytes, raw_bytes = await save_resume_upload(resume)

    application = JobApplication(
        job_id=parsed_job_id,
        job_title_snapshot=snapshot_title,
        user_id=current_user.id if current_user else None,
        first_name=clean_first,
        last_name=clean_last,
        email=normalized_email,
        phone=sanitize_text(phone) if phone and phone.strip() else None,
        portfolio_url=clean_portfolio,
        cover_letter=sanitize_text(cover_letter) if cover_letter and cover_letter.strip() else None,
        resume_filename=filename,
        resume_path=stored_path,
        resume_mime_type=mime_type,
        resume_size_bytes=size_bytes,
        status="pending",
    )
    session.add(application)
    session.flush()

    session.add(JobApplicationFile(application_id=application.id, content=raw_bytes))
    session.commit()
    session.refresh(application)
    return serialize_application(application, job_title_override=snapshot_title)


@router.get("/applications/me", response_model=PaginatedResponse[JobApplicationResponse])
def list_my_applications(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> PaginatedResponse[JobApplicationResponse]:
    """List job applications submitted by the authenticated user."""
    condition = (JobApplication.user_id == current_user.id) | (
        JobApplication.email == current_user.email
    )
    total = int(session.exec(select(func.count()).select_from(JobApplication).where(condition)).one())
    offset = (page - 1) * page_size
    rows = session.exec(
        select(JobApplication, JobPosting.title)
        .outerjoin(JobPosting, JobApplication.job_id == JobPosting.id)
        .where(condition)
        .order_by(JobApplication.created_at.desc())
        .offset(offset)
        .limit(page_size)
    ).all()
    total_pages = max(1, math.ceil(total / page_size)) if total else 1
    return PaginatedResponse(
        items=[serialize_application(row, job_title_override=title) for row, title in rows],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/applications", response_model=PaginatedResponse[JobApplicationResponse])
def list_all_applications(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    status_filter: str | None = Query(default=None, alias="status"),
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> PaginatedResponse[JobApplicationResponse]:
    """Admin-only paginated list of all candidate applications."""
    data = list_admin_applications(
        session,
        page=page,
        page_size=page_size,
        status_filter=status_filter,
    )
    return PaginatedResponse(
        items=data.items,
        total=data.total,
        page=data.page,
        page_size=data.page_size,
        total_pages=data.total_pages,
    )


@router.patch("/applications/{application_id}", response_model=JobApplicationResponse)
def update_application_status(
    application_id: uuid.UUID,
    payload: JobApplicationStatusUpdate,
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> JobApplicationResponse:
    """Admin-only update of a job application's review status or notes."""
    return update_application_admin(session, application_id=application_id, payload=payload)


@router.get("/applications/{application_id}/resume")
def download_application_resume(
    application_id: uuid.UUID,
    inline: bool = Query(default=False),
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> Response:
    """Admin-only endpoint to download or preview a candidate's uploaded resume."""
    application = session.get(JobApplication, application_id)
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")
    return _stream_resume_response(session, application, inline=inline)
