"""Add indexes on ordered timestamp and composite lookup columns.

Revision ID: 0002_add_query_indexes
Revises: 0001_initial_schema
Create Date: 2026-12-08 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "0002_add_query_indexes"
down_revision: Union[str, None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_index("ix_users_created_at", "users", ["created_at"], unique=False)
    op.create_index("ix_contact_messages_created_at", "contact_messages", ["created_at"], unique=False)
    op.create_index("ix_newsletter_subscribers_subscribed_at", "newsletter_subscribers", ["subscribed_at"], unique=False)
    op.create_index("ix_job_postings_created_at", "job_postings", ["created_at"], unique=False)
    op.create_index("ix_job_applications_created_at", "job_applications", ["created_at"], unique=False)
    op.create_index("ix_chat_messages_session_created", "chat_messages", ["session_id", "created_at"], unique=False)
    op.create_index("ix_refresh_tokens_family_revoked", "refresh_tokens", ["family_id", "revoked"], unique=False)
    op.create_index("ix_verification_tokens_user_purpose_used", "verification_tokens", ["user_id", "purpose", "used_at"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_verification_tokens_user_purpose_used", table_name="verification_tokens")
    op.drop_index("ix_refresh_tokens_family_revoked", table_name="refresh_tokens")
    op.drop_index("ix_chat_messages_session_created", table_name="chat_messages")
    op.drop_index("ix_job_applications_created_at", table_name="job_applications")
    op.drop_index("ix_job_postings_created_at", table_name="job_postings")
    op.drop_index("ix_newsletter_subscribers_subscribed_at", table_name="newsletter_subscribers")
    op.drop_index("ix_contact_messages_created_at", table_name="contact_messages")
    op.drop_index("ix_users_created_at", table_name="users")
