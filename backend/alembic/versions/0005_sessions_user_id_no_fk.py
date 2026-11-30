"""Drop the foreign key on sessions.user_id.

current_user() (app/auth.py) must refuse a session that names no existing user with
a 401 (AC-008), not let the database raise first. A hard foreign key here means that
row can never exist, so the defensive path in current_user() can never be exercised
or relied on. The column still always holds a real user's id in normal operation --
issue_token() writes it from a user that was just looked up -- only the database no
longer enforces that as a constraint.

Revision ID: 0005
Revises: 0004
"""

from alembic import op

revision: str = "0005"
down_revision: str | None = "0004"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.drop_constraint("sessions_user_id_fkey", "sessions", type_="foreignkey")


def downgrade() -> None:
    op.create_foreign_key(
        "sessions_user_id_fkey", "sessions", "users", ["user_id"], ["id"]
    )
