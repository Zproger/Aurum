"""add roi deposit name

Revision ID: f5b2d0e3a814
Revises: e4a1c9d2f703
Create Date: 2026-12-22 06:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'f5b2d0e3a814'
down_revision: Union[str, None] = 'e4a1c9d2f703'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('roi_deposits', sa.Column('name', sa.String(length=150), nullable=True))


def downgrade() -> None:
    op.drop_column('roi_deposits', 'name')
