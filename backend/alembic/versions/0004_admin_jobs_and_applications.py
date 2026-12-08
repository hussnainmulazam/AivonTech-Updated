"""Extend job_postings and job_applications for admin CRUD, soft delete, and resume persistence.

Revision ID: 0004_admin_jobs_and_apps
Revises: 0003_add_must_change_password
Create Date: 2026-12-08
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0004_admin_jobs_and_apps"
down_revision: str | Sequence[str] | None = "0003_add_must_change_password"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "job_postings",
        sa.Column("company", sa.String(length=150), nullable=False, server_default="AivonTech"),
    )
    op.add_column(
        "job_postings",
        sa.Column("category", sa.String(length=100), nullable=False, server_default="Engineering"),
    )
    op.add_column("job_postings", sa.Column("salary", sa.String(length=120), nullable=True))
    op.add_column(
        "job_postings",
        sa.Column("deadline", sa.DateTime(timezone=True), nullable=True),
    )
    op.add_column(
        "job_postings",
        sa.Column("status", sa.String(length=24), nullable=False, server_default="active"),
    )
    op.add_column(
        "job_postings",
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_job_postings_category", "job_postings", ["category"], unique=False)
    op.create_index("ix_job_postings_status", "job_postings", ["status"], unique=False)
    op.create_index("ix_job_postings_deleted_at", "job_postings", ["deleted_at"], unique=False)

    op.execute(
        "UPDATE job_postings SET category = department, "
        "status = CASE WHEN is_active THEN 'active' ELSE 'closed' END"
    )

    op.add_column(
        "job_applications",
        sa.Column("job_title_snapshot", sa.String(length=180), nullable=True),
    )
    op.add_column("job_applications", sa.Column("admin_notes", sa.Text(), nullable=True))

    op.execute(
        """
        UPDATE job_applications
        SET status = CASE status
            WHEN 'submitted' THEN 'pending'
            WHEN 'reviewing' THEN 'reviewed'
            WHEN 'interview' THEN 'shortlisted'
            WHEN 'offered' THEN 'hired'
            ELSE status
        END
        """
    )

    op.create_table(
        "job_application_files",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("application_id", sa.Uuid(), nullable=False),
        sa.Column("content", sa.LargeBinary(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["application_id"], ["job_applications.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("application_id"),
    )
    op.create_index(
        "ix_job_application_files_application_id",
        "job_application_files",
        ["application_id"],
        unique=True,
    )


def downgrade() -> None:
    op.drop_index("ix_job_application_files_application_id", table_name="job_application_files")
    op.drop_table("job_application_files")
    op.drop_column("job_applications", "admin_notes")
    op.drop_column("job_applications", "job_title_snapshot")
    op.drop_index("ix_job_postings_deleted_at", table_name="job_postings")
    op.drop_index("ix_job_postings_status", table_name="job_postings")
    op.drop_index("ix_job_postings_category", table_name="job_postings")
    op.drop_column("job_postings", "deleted_at")
    op.drop_column("job_postings", "status")
    op.drop_column("job_postings", "deadline")
    op.drop_column("job_postings", "salary")
    op.drop_column("job_postings", "category")
    op.drop_column("job_postings", "company")
