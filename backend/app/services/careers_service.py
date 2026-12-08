"""Shared careers business logic for admin and public routers (jobs, applications, CSV, stats)."""

import csv
from datetime import datetime, time, timezone
import io
import math
import uuid

from fastapi import HTTPException, status
from sqlmodel import Session, func, or_, select

from app.models.careers import JobApplication, JobPosting
from app.models.contact import ContactMessage
from app.models.newsletter import NewsletterSubscriber
from app.models.user import User, utcnow
from app.schemas.careers import (
    AdminOverviewData,
    ApplicationListData,
    JobApplicationResponse,
    JobApplicationStatusUpdate,
    JobListData,
    JobPostingCreate,
    JobPostingResponse,
    JobPostingUpdate,
    normalize_application_status,
)
from app.services.rag_service import invalidate_job_chunks_cache

APPLICATION_STATUSES = ("pending", "reviewed", "shortlisted", "rejected", "hired")


def serialize_job(job: JobPosting, *, applications_count: int = 0) -> JobPostingResponse:
    """Serialize a JobPosting ORM instance into JobPostingResponse."""
    return JobPostingResponse(
        id=job.id,
        title=job.title,
        company=job.company or "AivonTech",
        category=job.category or job.department,
        department=job.department,
        location=job.location,
        type=job.employment_type,
        employment_type=job.employment_type,
        salary=job.salary,
        description=job.description,
        requirements=list(job.requirements or []),
        responsibilities=list(job.responsibilities or []),
        deadline=job.deadline,
        status=job.status or ("active" if job.is_active else "closed"),
        is_active=job.is_active,
        deleted_at=job.deleted_at,
        applications_count=applications_count,
        created_at=job.created_at,
        updated_at=job.updated_at,
    )


def serialize_application(
    app_row: JobApplication,
    *,
    job_title_override: str | None = None,
) -> JobApplicationResponse:
    """Serialize a JobApplication ORM row cleanly with resolved job_title & normalized status."""
    resolved_title = (
        job_title_override
        or app_row.job_title_snapshot
        or "General Application"
    )
    return JobApplicationResponse(
        id=app_row.id,
        job_id=app_row.job_id,
        job_title=resolved_title,
        user_id=app_row.user_id,
        first_name=app_row.first_name,
        last_name=app_row.last_name,
        applicant_name=f"{app_row.first_name} {app_row.last_name}".strip(),
        email=app_row.email,
        phone=app_row.phone,
        portfolio_url=app_row.portfolio_url,
        cover_letter=app_row.cover_letter,
        resume_filename=app_row.resume_filename,
        resume_mime_type=app_row.resume_mime_type,
        resume_size_bytes=app_row.resume_size_bytes,
        status=normalize_application_status(app_row.status),
        admin_notes=app_row.admin_notes,
        created_at=app_row.created_at,
        updated_at=app_row.updated_at,
    )


def _job_application_counts(session: Session, job_ids: list[uuid.UUID]) -> dict[uuid.UUID, int]:
    """Batch-fetch application counts per job_id in one query (prevents N+1 queries)."""
    if not job_ids:
        return {}
    rows = session.exec(
        select(JobApplication.job_id, func.count(JobApplication.id))
        .where(JobApplication.job_id.in_(job_ids))
        .group_by(JobApplication.job_id)
    ).all()
    return {jid: int(cnt) for jid, cnt in rows if jid is not None}


def list_jobs(
    session: Session,
    *,
    page: int = 1,
    page_size: int = 20,
    department: str | None = None,
    category: str | None = None,
    status_filter: str | None = None,
    search: str | None = None,
    include_inactive: bool = False,
) -> JobListData:
    """List non-deleted jobs with application counts and optional filters."""
    query = select(JobPosting).where(JobPosting.deleted_at.is_(None))
    count_query = select(func.count()).select_from(JobPosting).where(JobPosting.deleted_at.is_(None))

    if status_filter:
        normalized_status = status_filter.strip().lower()
        query = query.where(JobPosting.status == normalized_status)
        count_query = count_query.where(JobPosting.status == normalized_status)
    elif not include_inactive:
        query = query.where(JobPosting.status == "active", JobPosting.is_active == True)  # noqa: E712
        count_query = count_query.where(JobPosting.status == "active", JobPosting.is_active == True)  # noqa: E712

    cat = category or department
    if cat:
        clean_cat = cat.strip()
        cond = (JobPosting.category == clean_cat) | (JobPosting.department == clean_cat)
        query = query.where(cond)
        count_query = count_query.where(cond)

    if search and search.strip():
        pat = f"%{search.strip()}%"
        search_cond = or_(
            JobPosting.title.ilike(pat),
            JobPosting.company.ilike(pat),
            JobPosting.location.ilike(pat),
            JobPosting.category.ilike(pat),
        )
        query = query.where(search_cond)
        count_query = count_query.where(search_cond)

    total = int(session.exec(count_query).one())
    offset = (page - 1) * page_size
    jobs = session.exec(
        query.order_by(JobPosting.created_at.desc()).offset(offset).limit(page_size)
    ).all()
    counts = _job_application_counts(session, [j.id for j in jobs])
    total_pages = max(1, math.ceil(total / page_size)) if total else 1
    return JobListData(
        items=[serialize_job(j, applications_count=counts.get(j.id, 0)) for j in jobs],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


def get_job_or_404(session: Session, job_id: uuid.UUID, *, allow_deleted: bool = False) -> JobPosting:
    """Fetch a JobPosting by ID or raise HTTP 404."""
    job = session.get(JobPosting, job_id)
    if not job or (not allow_deleted and job.deleted_at is not None):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job posting not found.")
    return job


def create_job_posting(session: Session, payload: JobPostingCreate) -> JobPostingResponse:
    """Create and persist a new JobPosting."""
    job = JobPosting(
        title=payload.title,
        company=payload.company,
        category=payload.category or payload.department or "Engineering",
        department=payload.department or payload.category or "Engineering",
        location=payload.location,
        employment_type=payload.employment_type or payload.type or "Full-Time",
        salary=payload.salary,
        description=payload.description,
        requirements=payload.requirements,
        responsibilities=payload.responsibilities,
        deadline=payload.deadline,
        status=payload.status or "active",
        is_active=bool(payload.is_active if payload.is_active is not None else True),
    )
    session.add(job)
    session.commit()
    session.refresh(job)
    invalidate_job_chunks_cache()
    return serialize_job(job, applications_count=0)


def update_job_posting(
    session: Session,
    *,
    job_id: uuid.UUID,
    payload: JobPostingUpdate,
) -> JobPostingResponse:
    """Update an existing non-deleted JobPosting and keep status/is_active synced."""
    job = get_job_or_404(session, job_id)
    updates = payload.model_dump(exclude_unset=True)

    if "type" in updates and updates["type"]:
        job.employment_type = updates["type"]
    if "employment_type" in updates and updates["employment_type"]:
        job.employment_type = updates["employment_type"]

    if "category" in updates and updates["category"]:
        job.category = updates["category"]
        if "department" not in updates or not updates["department"]:
            job.department = updates["category"]
    if "department" in updates and updates["department"]:
        job.department = updates["department"]
        if "category" not in updates or not updates["category"]:
            job.category = updates["department"]

    for simple_field in ("title", "company", "location", "salary", "description", "requirements", "responsibilities", "deadline"):
        if simple_field in updates:
            setattr(job, simple_field, updates[simple_field])

    if "status" in updates and updates["status"] is not None:
        job.status = updates["status"]
        job.is_active = job.status == "active"
    elif "is_active" in updates and updates["is_active"] is not None:
        job.is_active = bool(updates["is_active"])
        job.status = "active" if job.is_active else "closed"

    job.updated_at = utcnow()
    session.add(job)
    session.commit()
    session.refresh(job)
    invalidate_job_chunks_cache()

    counts = _job_application_counts(session, [job.id])
    return serialize_job(job, applications_count=counts.get(job.id, 0))


def toggle_job_status(session: Session, *, job_id: uuid.UUID) -> JobPostingResponse:
    """Toggle a job between active and closed in one click."""
    job = get_job_or_404(session, job_id)
    if job.status == "active" and job.is_active:
        job.status = "closed"
        job.is_active = False
    else:
        job.status = "active"
        job.is_active = True
    job.updated_at = utcnow()
    session.add(job)
    session.commit()
    session.refresh(job)
    invalidate_job_chunks_cache()

    counts = _job_application_counts(session, [job.id])
    return serialize_job(job, applications_count=counts.get(job.id, 0))


def soft_delete_job_posting(session: Session, *, job_id: uuid.UUID) -> dict:
    """Soft-delete a job posting (set deleted_at, mark closed) and snapshot title onto linked applications."""
    job = get_job_or_404(session, job_id)
    now = utcnow()
    job.deleted_at = now
    job.status = "closed"
    job.is_active = False
    job.updated_at = now
    session.add(job)

    linked_apps = session.exec(select(JobApplication).where(JobApplication.job_id == job.id)).all()
    for app_row in linked_apps:
        if not app_row.job_title_snapshot:
            app_row.job_title_snapshot = job.title
            session.add(app_row)

    session.commit()
    invalidate_job_chunks_cache()
    return {
        "id": str(job.id),
        "deleted_at": now.isoformat(),
        "preserved_applications": len(linked_apps),
    }


def _application_status_counts(session: Session) -> dict[str, int]:
    """Compute exact total & per-status application counts in one GROUP BY query."""
    rows = session.exec(
        select(JobApplication.status, func.count(JobApplication.id)).group_by(JobApplication.status)
    ).all()
    counts: dict[str, int] = {st: 0 for st in APPLICATION_STATUSES}
    for raw_status, cnt in rows:
        try:
            canon = normalize_application_status(raw_status)
        except ValueError:
            canon = "pending"
        counts[canon] = counts.get(canon, 0) + int(cnt)
    return counts


def _build_applications_filters(
    *,
    search: str | None = None,
    job_id: uuid.UUID | None = None,
    status_filter: str | None = None,
    date_from: str | None = None,
    date_to: str | None = None,
):
    conditions = []
    if job_id is not None:
        conditions.append(JobApplication.job_id == job_id)
    if status_filter and status_filter.strip():
        canon = normalize_application_status(status_filter)
        matching_raw = {canon}
        if canon == "pending":
            matching_raw.add("submitted")
        elif canon == "reviewed":
            matching_raw.add("reviewing")
        elif canon == "shortlisted":
            matching_raw.add("interview")
        elif canon == "hired":
            matching_raw.add("offered")
        conditions.append(JobApplication.status.in_(list(matching_raw)))

    if search and search.strip():
        pat = f"%{search.strip()}%"
        conditions.append(
            or_(
                JobApplication.first_name.ilike(pat),
                JobApplication.last_name.ilike(pat),
                JobApplication.email.ilike(pat),
                JobApplication.phone.ilike(pat),
                JobApplication.resume_filename.ilike(pat),
                JobApplication.job_title_snapshot.ilike(pat),
                JobPosting.title.ilike(pat),
            )
        )

    if date_from and date_from.strip():
        try:
            dt_from = datetime.fromisoformat(date_from.strip()).replace(tzinfo=timezone.utc)
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date_from format; expected YYYY-MM-DD.",
            ) from exc
        conditions.append(JobApplication.created_at >= datetime.combine(dt_from.date(), time.min, tzinfo=timezone.utc))

    if date_to and date_to.strip():
        try:
            dt_to = datetime.fromisoformat(date_to.strip()).replace(tzinfo=timezone.utc)
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date_to format; expected YYYY-MM-DD.",
            ) from exc
        conditions.append(JobApplication.created_at <= datetime.combine(dt_to.date(), time.max, tzinfo=timezone.utc))

    return conditions


def list_admin_applications(
    session: Session,
    *,
    page: int = 1,
    page_size: int = 20,
    search: str | None = None,
    job_id: uuid.UUID | None = None,
    status_filter: str | None = None,
    date_from: str | None = None,
    date_to: str | None = None,
    sort_by: str = "created_at",
    sort_dir: str = "desc",
) -> ApplicationListData:
    """List applications for admin with server-side search, filtering, sorting, and pagination."""
    conditions = _build_applications_filters(
        search=search,
        job_id=job_id,
        status_filter=status_filter,
        date_from=date_from,
        date_to=date_to,
    )

    sort_map = {
        "created_at": JobApplication.created_at,
        "name": JobApplication.first_name,
        "first_name": JobApplication.first_name,
        "email": JobApplication.email,
        "status": JobApplication.status,
    }
    sort_col = sort_map.get(sort_by.lower(), JobApplication.created_at)
    order_expr = sort_col.asc() if sort_dir.lower() == "asc" else sort_col.desc()

    base_stmt = select(JobApplication, JobPosting.title).outerjoin(
        JobPosting, JobApplication.job_id == JobPosting.id
    )
    count_stmt = (
        select(func.count())
        .select_from(JobApplication)
        .outerjoin(JobPosting, JobApplication.job_id == JobPosting.id)
    )
    for cond in conditions:
        base_stmt = base_stmt.where(cond)
        count_stmt = count_stmt.where(cond)

    total = int(session.exec(count_stmt).one())
    offset = (page - 1) * page_size
    rows = session.exec(base_stmt.order_by(order_expr).offset(offset).limit(page_size)).all()
    items = [serialize_application(app_row, job_title_override=title) for app_row, title in rows]
    total_pages = max(1, math.ceil(total / page_size)) if total else 1
    return ApplicationListData(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
        status_counts=_application_status_counts(session),
    )


def get_application_detail(session: Session, *, application_id: uuid.UUID) -> JobApplicationResponse:
    """Fetch a single candidate application with resolved job title."""
    row = session.exec(
        select(JobApplication, JobPosting.title)
        .outerjoin(JobPosting, JobApplication.job_id == JobPosting.id)
        .where(JobApplication.id == application_id)
    ).first()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")
    app_row, job_title = row
    return serialize_application(app_row, job_title_override=job_title)


def update_application_admin(
    session: Session,
    *,
    application_id: uuid.UUID,
    payload: JobApplicationStatusUpdate,
) -> JobApplicationResponse:
    """Update an application's review status and/or admin notes."""
    application = session.get(JobApplication, application_id)
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")

    if payload.status is not None:
        application.status = payload.status
    if payload.admin_notes is not None:
        application.admin_notes = payload.admin_notes or None
    application.updated_at = utcnow()
    session.add(application)
    session.commit()
    session.refresh(application)

    job_title = (
        session.exec(select(JobPosting.title).where(JobPosting.id == application.job_id)).first()
        if application.job_id
        else None
    )
    return serialize_application(application, job_title_override=job_title)


def _csv_safe(value: object) -> str:
    """Prevent CSV formula injection in spreadsheet exports."""
    text = "" if value is None else str(value)
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text


def export_applications_csv(
    session: Session,
    *,
    search: str | None = None,
    job_id: uuid.UUID | None = None,
    status_filter: str | None = None,
    date_from: str | None = None,
    date_to: str | None = None,
) -> str:
    """Build CSV export string for filtered applications."""
    conditions = _build_applications_filters(
        search=search,
        job_id=job_id,
        status_filter=status_filter,
        date_from=date_from,
        date_to=date_to,
    )
    stmt = (
        select(JobApplication, JobPosting.title)
        .outerjoin(JobPosting, JobApplication.job_id == JobPosting.id)
        .order_by(JobApplication.created_at.desc())
        .limit(5000)
    )
    for cond in conditions:
        stmt = stmt.where(cond)

    rows = session.exec(stmt).all()
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "Application ID",
            "Applicant Name",
            "Email",
            "Phone",
            "Job Title",
            "Status",
            "Resume File",
            "Portfolio URL",
            "Applied Date",
            "Admin Notes",
        ]
    )
    for app_row, job_title in rows:
        item = serialize_application(app_row, job_title_override=job_title)
        writer.writerow(
            [
                _csv_safe(item.id),
                _csv_safe(item.applicant_name),
                _csv_safe(item.email),
                _csv_safe(item.phone or ""),
                _csv_safe(item.job_title),
                _csv_safe(item.status.title()),
                _csv_safe(item.resume_filename),
                _csv_safe(item.portfolio_url or ""),
                _csv_safe(item.created_at.isoformat()),
                _csv_safe(item.admin_notes or ""),
            ]
        )
    return buf.getvalue()


def get_admin_overview(session: Session) -> AdminOverviewData:
    """Compute real database counts across users, contacts, newsletter, jobs, and applications."""
    users_count = int(session.exec(select(func.count()).select_from(User)).one())
    contacts_count = int(session.exec(select(func.count()).select_from(ContactMessage)).one())
    subscribers_count = int(session.exec(select(func.count()).select_from(NewsletterSubscriber)).one())

    job_status_rows = session.exec(
        select(JobPosting.status, func.count(JobPosting.id))
        .where(JobPosting.deleted_at.is_(None))
        .group_by(JobPosting.status)
    ).all()
    jobs_by_status = {"draft": 0, "active": 0, "closed": 0}
    for st, cnt in job_status_rows:
        key = (st or "active").lower()
        jobs_by_status[key] = jobs_by_status.get(key, 0) + int(cnt)
    jobs_total = sum(jobs_by_status.values())

    app_by_status = _application_status_counts(session)
    applications_total = sum(app_by_status.values())

    jobs_data = list_jobs(session, page=1, page_size=100, include_inactive=True)
    return AdminOverviewData(
        users_count=users_count,
        contacts_count=contacts_count,
        subscribers_count=subscribers_count,
        jobs_total=jobs_total,
        jobs_by_status=jobs_by_status,
        applications_total=applications_total,
        applications_by_status=app_by_status,
        top_jobs=jobs_data.items,
    )
