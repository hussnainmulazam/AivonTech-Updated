"""Careers router: open job postings and candidate applications with resume upload."""

import math
from pathlib import Path
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, UploadFile, status
from fastapi.responses import FileResponse
from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlmodel import Session, func, select

from app.core.deps import get_current_user, get_optional_user, require_role
from app.core.rate_limit import limiter
from app.db.session import get_session
from app.models.careers import JobApplication, JobPosting
from app.models.user import User, utcnow
from app.schemas.careers import (
    JobApplicationResponse,
    JobApplicationStatusUpdate,
    JobPostingCreate,
    JobPostingResponse,
    JobPostingUpdate,
)
from app.schemas.common import MessageResponse, PaginatedResponse
from app.services.rag_service import invalidate_job_chunks_cache
from app.services.storage import save_resume_upload

router = APIRouter(prefix="/careers", tags=["careers"])
_email_adapter = TypeAdapter(EmailStr)


@router.get("/jobs", response_model=PaginatedResponse[JobPostingResponse])
def list_jobs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    department: str | None = Query(default=None),
    include_inactive: bool = Query(default=False),
    session: Session = Depends(get_session),
) -> PaginatedResponse[JobPostingResponse]:
    """List open job postings (paginated)."""
    query = select(JobPosting)
    count_query = select(func.count()).select_from(JobPosting)
    if not include_inactive:
        query = query.where(JobPosting.is_active == True)  # noqa: E712
        count_query = count_query.where(JobPosting.is_active == True)  # noqa: E712
    if department:
        query = query.where(JobPosting.department == department)
        count_query = count_query.where(JobPosting.department == department)

    total = session.exec(count_query).one()
    offset = (page - 1) * page_size
    jobs = session.exec(
        query.order_by(JobPosting.created_at.asc()).offset(offset).limit(page_size)
    ).all()
    total_pages = max(1, math.ceil(total / page_size)) if total else 1
    return PaginatedResponse(
        items=[JobPostingResponse.model_validate(j) for j in jobs],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/jobs/{job_id}", response_model=JobPostingResponse)
def get_job(job_id: uuid.UUID, session: Session = Depends(get_session)) -> JobPostingResponse:
    """Get a single job posting by ID."""
    job = session.get(JobPosting, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job posting not found.")
    return JobPostingResponse.model_validate(job)


@router.post("/jobs", response_model=JobPostingResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    payload: JobPostingCreate,
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> JobPostingResponse:
    """Admin-only creation of a job posting."""
    job = JobPosting(**payload.model_dump())
    session.add(job)
    session.commit()
    session.refresh(job)
    invalidate_job_chunks_cache()
    return JobPostingResponse.model_validate(job)


@router.patch("/jobs/{job_id}", response_model=JobPostingResponse)
def update_job(
    job_id: uuid.UUID,
    payload: JobPostingUpdate,
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> JobPostingResponse:
    """Admin-only update of a job posting."""
    job = session.get(JobPosting, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job posting not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(job, field, value)
    job.updated_at = utcnow()
    session.add(job)
    session.commit()
    session.refresh(job)
    invalidate_job_chunks_cache()
    return JobPostingResponse.model_validate(job)


@router.delete("/jobs/{job_id}", response_model=MessageResponse)
def delete_job(
    job_id: uuid.UUID,
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> MessageResponse:
    """Admin-only deletion of a job posting."""
    job = session.get(JobPosting, job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job posting not found.")
    session.delete(job)
    session.commit()
    invalidate_job_chunks_cache()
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
    """Submit a job application with PDF/DOCX resume upload (rate-limited + honeypot)."""
    if website_hp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid form submission.",
        )

    try:
        normalized_email = str(_email_adapter.validate_python(email.strip().lower()))
    except ValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Please provide a valid email address.",
        ) from exc

    parsed_job_id: uuid.UUID | None = None
    if job_id and job_id.strip():
        try:
            parsed_job_id = uuid.UUID(job_id.strip())
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Invalid job_id format.",
            ) from exc
        job = session.get(JobPosting, parsed_job_id)
        if not job or not job.is_active:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Selected job posting is no longer available.",
            )

    clean_portfolio = portfolio_url.strip() if portfolio_url and portfolio_url.strip() else None
    if clean_portfolio and not (clean_portfolio.startswith("https://") or clean_portfolio.startswith("http://")):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="LinkedIn / Portfolio URL must start with http:// or https://.",
        )

    filename, stored_path, mime_type, size_bytes = await save_resume_upload(resume)

    application = JobApplication(
        job_id=parsed_job_id,
        user_id=current_user.id if current_user else None,
        first_name=first_name.strip(),
        last_name=last_name.strip(),
        email=normalized_email,
        phone=phone.strip() if phone and phone.strip() else None,
        portfolio_url=clean_portfolio,
        cover_letter=cover_letter.strip() if cover_letter and cover_letter.strip() else None,
        resume_filename=filename,
        resume_path=stored_path,
        resume_mime_type=mime_type,
        resume_size_bytes=size_bytes,
        status="submitted",
    )
    session.add(application)
    session.commit()
    session.refresh(application)
    return JobApplicationResponse.model_validate(application)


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
    total = session.exec(select(func.count()).select_from(JobApplication).where(condition)).one()
    offset = (page - 1) * page_size
    rows = session.exec(
        select(JobApplication)
        .where(condition)
        .order_by(JobApplication.created_at.desc())
        .offset(offset)
        .limit(page_size)
    ).all()
    total_pages = max(1, math.ceil(total / page_size)) if total else 1
    return PaginatedResponse(
        items=[JobApplicationResponse.model_validate(row) for row in rows],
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
    query = select(JobApplication)
    count_query = select(func.count()).select_from(JobApplication)
    if status_filter:
        query = query.where(JobApplication.status == status_filter)
        count_query = count_query.where(JobApplication.status == status_filter)

    total = session.exec(count_query).one()
    offset = (page - 1) * page_size
    rows = session.exec(
        query.order_by(JobApplication.created_at.desc()).offset(offset).limit(page_size)
    ).all()
    total_pages = max(1, math.ceil(total / page_size)) if total else 1
    return PaginatedResponse(
        items=[JobApplicationResponse.model_validate(row) for row in rows],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.patch("/applications/{application_id}", response_model=JobApplicationResponse)
def update_application_status(
    application_id: uuid.UUID,
    payload: JobApplicationStatusUpdate,
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> JobApplicationResponse:
    """Admin-only update of a job application's review status."""
    application = session.get(JobApplication, application_id)
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")
    application.status = payload.status
    application.updated_at = utcnow()
    session.add(application)
    session.commit()
    session.refresh(application)
    return JobApplicationResponse.model_validate(application)


@router.get("/applications/{application_id}/resume")
def download_application_resume(
    application_id: uuid.UUID,
    _: User = Depends(require_role("admin")),
    session: Session = Depends(get_session),
) -> FileResponse:
    """Admin-only endpoint to download a candidate's uploaded resume."""
    application = session.get(JobApplication, application_id)
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")
    path = Path(application.resume_path)
    if not path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume file not found.")
    return FileResponse(
        path=path,
        media_type=application.resume_mime_type,
        filename=application.resume_filename,
    )
