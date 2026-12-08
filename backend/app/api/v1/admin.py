"""Dedicated Admin API router protected by admin RBAC and consistent {success, message, data, errors} responses."""

import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlmodel import Session

from app.api.v1.careers import _stream_resume_response
from app.core.deps import require_role
from app.db.session import get_session
from app.models.careers import JobApplication
from app.schemas.careers import (
    AdminOverviewData,
    ApplicationListData,
    JobApplicationResponse,
    JobApplicationStatusUpdate,
    JobListData,
    JobPostingCreate,
    JobPostingResponse,
    JobPostingUpdate,
)
from app.schemas.common import ApiResponse
from app.services.careers_service import (
    create_job_posting,
    export_applications_csv,
    get_admin_overview,
    get_application_detail,
    get_job_or_404,
    list_admin_applications,
    list_jobs,
    serialize_job,
    soft_delete_job_posting,
    toggle_job_status,
    update_application_admin,
    update_job_posting,
)

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(require_role("admin"))],
)


@router.get("/overview", response_model=ApiResponse[AdminOverviewData])
def admin_overview(session: Session = Depends(get_session)) -> ApiResponse[AdminOverviewData]:
    """Return real DB metrics, application status breakdown, and job applicant counts."""
    data = get_admin_overview(session)
    return ApiResponse(success=True, message="Admin overview loaded.", data=data)


@router.get("/jobs", response_model=ApiResponse[JobListData])
def admin_list_jobs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    category: str | None = Query(default=None),
    session: Session = Depends(get_session),
) -> ApiResponse[JobListData]:
    """List all non-deleted jobs (draft, active, closed) with applicant counts."""
    data = list_jobs(
        session,
        page=page,
        page_size=page_size,
        search=search,
        status_filter=status_filter,
        category=category,
        include_inactive=True,
    )
    return ApiResponse(success=True, message="Jobs loaded.", data=data)


@router.post("/jobs", response_model=ApiResponse[JobPostingResponse], status_code=status.HTTP_201_CREATED)
def admin_create_job(
    payload: JobPostingCreate,
    session: Session = Depends(get_session),
) -> ApiResponse[JobPostingResponse]:
    """Create a new job posting."""
    job = create_job_posting(session, payload)
    return ApiResponse(success=True, message=f"Job '{job.title}' created successfully.", data=job)


@router.get("/jobs/{job_id}", response_model=ApiResponse[JobPostingResponse])
def admin_get_job(
    job_id: uuid.UUID,
    session: Session = Depends(get_session),
) -> ApiResponse[JobPostingResponse]:
    """Fetch a single non-deleted job for editing."""
    job = get_job_or_404(session, job_id)
    return ApiResponse(success=True, message="Job loaded.", data=serialize_job(job))


@router.patch("/jobs/{job_id}", response_model=ApiResponse[JobPostingResponse])
def admin_update_job(
    job_id: uuid.UUID,
    payload: JobPostingUpdate,
    session: Session = Depends(get_session),
) -> ApiResponse[JobPostingResponse]:
    """Update a job posting."""
    job = update_job_posting(session, job_id=job_id, payload=payload)
    return ApiResponse(success=True, message=f"Job '{job.title}' updated successfully.", data=job)


@router.patch("/jobs/{job_id}/toggle-status", response_model=ApiResponse[JobPostingResponse])
def admin_toggle_job_status(
    job_id: uuid.UUID,
    session: Session = Depends(get_session),
) -> ApiResponse[JobPostingResponse]:
    """One-click toggle between active and closed."""
    job = toggle_job_status(session, job_id=job_id)
    return ApiResponse(success=True, message=f"Job '{job.title}' is now {job.status}.", data=job)


@router.delete("/jobs/{job_id}", response_model=ApiResponse[dict])
def admin_delete_job(
    job_id: uuid.UUID,
    session: Session = Depends(get_session),
) -> ApiResponse[dict]:
    """Soft-delete a job posting (sets deleted_at while keeping linked applications viewable)."""
    result = soft_delete_job_posting(session, job_id=job_id)
    return ApiResponse(success=True, message="Job posting removed successfully.", data=result)


@router.get("/applications", response_model=ApiResponse[ApplicationListData])
def admin_list_applications(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None),
    job_id: uuid.UUID | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    date_from: str | None = Query(default=None),
    date_to: str | None = Query(default=None),
    sort_by: str = Query(default="created_at"),
    sort_dir: str = Query(default="desc"),
    session: Session = Depends(get_session),
) -> ApiResponse[ApplicationListData]:
    """List applications with search, job/status/date filtering, sorting, and server pagination."""
    data = list_admin_applications(
        session,
        page=page,
        page_size=page_size,
        search=search,
        job_id=job_id,
        status_filter=status_filter,
        date_from=date_from,
        date_to=date_to,
        sort_by=sort_by,
        sort_dir=sort_dir,
    )
    return ApiResponse(success=True, message="Applications loaded.", data=data)


@router.get("/applications/export")
def admin_export_applications_csv(
    search: str | None = Query(default=None),
    job_id: uuid.UUID | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    date_from: str | None = Query(default=None),
    date_to: str | None = Query(default=None),
    session: Session = Depends(get_session),
) -> Response:
    """Export filtered candidate applications as CSV."""
    csv_text = export_applications_csv(
        session,
        search=search,
        job_id=job_id,
        status_filter=status_filter,
        date_from=date_from,
        date_to=date_to,
    )
    return Response(
        content=csv_text,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="aivontech-applications.csv"'},
    )


@router.get("/applications/{application_id}", response_model=ApiResponse[JobApplicationResponse])
def admin_get_application(
    application_id: uuid.UUID,
    session: Session = Depends(get_session),
) -> ApiResponse[JobApplicationResponse]:
    """Fetch full application details."""
    item = get_application_detail(session, application_id=application_id)
    return ApiResponse(success=True, message="Application loaded.", data=item)


@router.patch("/applications/{application_id}", response_model=ApiResponse[JobApplicationResponse])
def admin_update_application(
    application_id: uuid.UUID,
    payload: JobApplicationStatusUpdate,
    session: Session = Depends(get_session),
) -> ApiResponse[JobApplicationResponse]:
    """Update application status (Pending/Reviewed/Shortlisted/Rejected/Hired) and admin notes."""
    updated = update_application_admin(session, application_id=application_id, payload=payload)
    return ApiResponse(
        success=True,
        message=f"Application updated ({updated.status.title()}).",
        data=updated,
    )


@router.get("/applications/{application_id}/resume")
def admin_get_application_resume(
    application_id: uuid.UUID,
    inline: bool = Query(default=False),
    session: Session = Depends(get_session),
) -> Response:
    """Download or preview candidate resume from disk or DB."""
    application = session.get(JobApplication, application_id)
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")
    return _stream_resume_response(session, application, inline=inline)
