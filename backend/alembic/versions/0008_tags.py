"""Tags (US-011): the tags table, and the note_tags table that links notes to them.

Revision ID: 0008
Revises: 0007
"""

import sqlalchemy as sa
from alembic import op

revision: str = "0008"
down_revision: str | None = "0007"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.create_table(
        "tags",
        sa.Column("id", sa.String(36), primary_key=True, nullable=False),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.UniqueConstraint("user_id", "name", name="uq_tags_user_id_name"),
    )
    op.create_table(
        "note_tags",
        sa.Column(
            "note_id", sa.String(36), sa.ForeignKey("notes.id"), primary_key=True, nullable=False
        ),
        sa.Column(
            "tag_id", sa.String(36), sa.ForeignKey("tags.id"), primary_key=True, nullable=False
        ),
    )


def downgrade() -> None:
    op.drop_table("note_tags")
    op.drop_table("tags")
