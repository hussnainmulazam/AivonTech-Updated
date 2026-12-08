"""Validated resume file upload storage helper supporting PDF, DOC, and DOCX."""

from pathlib import Path
import re
import uuid

from fastapi import HTTPException, UploadFile, status
from sqlmodel import Session, select

from app.core.config import get_settings
from app.models.careers import JobApplication, JobApplicationFile

ALLOWED_RESUME_EXTENSIONS = {".pdf", ".doc", ".docx"}
ALLOWED_RESUME_MIME_TYPES = {
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",  # Some browsers send generic MIME for .doc/.docx
}

_SAFE_NAME_RE = re.compile(r"[^A-Za-z0-9._-]+")


def sanitize_resume_filename(raw_name: str | None, ext: str) -> str:
    """Return a clean, traversal-safe filename keeping its verified extension."""
    base = Path(raw_name or f"resume{ext}").name
    stem = Path(base).stem
    safe_stem = _SAFE_NAME_RE.sub("_", stem).strip("._-") or "resume"
    return f"{safe_stem[:180]}{ext}"


def _validate_file_signature(ext: str, content: bytes) -> bool:
    """Verify magic bytes match PDF, DOC (OLE2), or DOCX (ZIP container)."""
    if ext == ".pdf":
        return content.startswith(b"%PDF")
    if ext == ".doc":
        return content.startswith(b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1")
    if ext == ".docx":
        return content.startswith(b"PK\x03\x04") or content.startswith(b"PK\x05\x06")
    return False


def _canonical_mime_for_ext(ext: str) -> str:
    if ext == ".pdf":
        return "application/pdf"
    if ext == ".doc":
        return "application/msword"
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


async def save_resume_upload(file: UploadFile) -> tuple[str, str, str, int, bytes]:
    """Validate and persist an uploaded PDF/DOC/DOCX resume.

    Returns (sanitized_name, stored_path, mime_type, size_bytes, raw_bytes).
    Disk persistence degrades cleanly to DB storage on read-only serverless filesystems.
    """
    settings = get_settings()
    raw_name = Path(file.filename or "resume.pdf").name
    ext = Path(raw_name).suffix.lower()

    if ext not in ALLOWED_RESUME_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid resume file type. Only PDF, DOC, and DOCX files are accepted.",
        )

    mime_type = (file.content_type or "application/octet-stream").split(";")[0].strip().lower()
    if mime_type not in ALLOWED_RESUME_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported resume MIME type.",
        )

    content = await file.read(settings.MAX_RESUME_SIZE_BYTES + 1)
    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded resume file is empty.",
        )
    if len(content) > settings.MAX_RESUME_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Resume file exceeds the 5MB size limit.",
        )
    if not _validate_file_signature(ext, content):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file contents do not match a valid PDF, DOC, or DOCX document.",
        )

    safe_name = sanitize_resume_filename(raw_name, ext)
    stored_name = f"{uuid.uuid4()}{ext}"
    stored_path_str = f"db://{stored_name}"

    try:
        bucket_dir = Path(settings.UPLOAD_DIR)
        if settings.STORAGE_BUCKET:
            bucket_dir = bucket_dir / settings.STORAGE_BUCKET / "resumes"
        bucket_dir.mkdir(parents=True, exist_ok=True)
        disk_path = bucket_dir / stored_name
        disk_path.write_bytes(content)
        stored_path_str = str(disk_path)
    except OSError:
        # Read-only container/serverless filesystem: DB JobApplicationFile holds authoritative bytes.
        pass

    return safe_name[:255], stored_path_str, _canonical_mime_for_ext(ext), len(content), content


def load_resume_bytes(session: Session, application: JobApplication) -> bytes | None:
    """Load candidate resume bytes from disk if available, else from database storage."""
    if application.resume_path and not application.resume_path.startswith("db://"):
        disk_path = Path(application.resume_path)
        if disk_path.is_file():
            return disk_path.read_bytes()

    file_row = session.exec(
        select(JobApplicationFile).where(JobApplicationFile.application_id == application.id)
    ).first()
    return file_row.content if file_row else None
