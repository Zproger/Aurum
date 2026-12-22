"""Saved rows of the Yield calculator — account name, amount and annual
interest rate per deposit. The calculator replaces the whole ordered list on
save (PUT /api/roi/deposits), so the exact set of rows survives navigation
and restarts. A blank half-typed field is stored as NULL rather than
dropped, so switching tabs mid-edit doesn't lose what was already typed."""
from decimal import Decimal

from sqlalchemy import Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.models.mixins import TimestampMixin


class RoiDeposit(Base, TimestampMixin):
    __tablename__ = "roi_deposits"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    amount: Mapped[Decimal | None] = mapped_column(Numeric(14, 2), nullable=True)
    rate: Mapped[Decimal | None] = mapped_column(Numeric(8, 4), nullable=True)
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
