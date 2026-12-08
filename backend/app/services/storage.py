"""Validated resume file upload storage helper."""

from pathlib import Path
import uuid

from fastapi import HTTPException, UploadFile, status

from app.core.config import get_settings

ALLOWED_RESUME_EXTENSIONS = {".pdf", ".docx"}
ALLOWED_RESUME_MIME_TYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",  # Some browsers send generic MIME for .docx
}


def _validate_file_signature(ext: str, content: bytes) -> bool:
    """Verify magic bytes match PDF or DOCX (ZIP container)."""
    if ext == ".pdf":
        return content.startswith(b"%PDF")
    if ext == ".docx":
        return content.startswith(b"PK\x03\x04") or content.startswith(b"PK\x05\x06")
    return False


async def save_resume_upload(file: UploadFile) -> tuple[str, str, str, int]:
    """Validate and persist an uploaded PDF/DOCX resume, returning (original_name, path, mime, size)."""
    settings = get_settings()
    original_name = Path(file.filename or "resume.pdf").name
    ext = Path(original_name).suffix.lower()

    if ext not in ALLOWED_RESUME_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid resume file type. Only PDF and DOCX files are accepted.",
        )

    mime_type = (file.content_type or "application/octet-stream").lower()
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
            detail="Uploaded file contents do not match a valid PDF or DOCX document.",
        )

    bucket_dir = Path(settings.UPLOAD_DIR)
    if settings.STORAGE_BUCKET:
        bucket_dir = bucket_dir / settings.STORAGE_BUCKET / "resumes"
    bucket_dir.mkdir(parents=True, exist_ok=True)
    stored_name = f"{uuid.uuid4()}{ext}"
    stored_path = bucket_dir / stored_name
    stored_path.write_bytes(content)

    canonical_mime = (
        "application/pdf"
        if ext == ".pdf"
        else "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
    return original_name[:255], str(stored_path), canonical_mime, len(content)
