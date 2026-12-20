"""Folders (US-010): the folders table, and the notes.folder_id column it is
referenced from.

Revision ID: 0007
Revises: 0006
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0007"
down_revision: str | None = "0006"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.create_table(
        "folders",
        sa.Column("id", sa.String(36), primary_key=True, nullable=False),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.add_column(
        "notes",
        sa.Column("folder_id", sa.String(36), sa.ForeignKey("folders.id"), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("notes", "folder_id")
    op.drop_table("folders")
