from fastapi import APIRouter, Depends
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_session
from app.models.roi import RoiDeposit
from app.schemas.roi import RoiDepositRead, RoiDepositsSave

router = APIRouter(prefix="/roi", tags=["roi"])


async def _list_deposits(session: AsyncSession) -> list[RoiDeposit]:
    result = await session.execute(select(RoiDeposit).order_by(RoiDeposit.position, RoiDeposit.id))
    return list(result.scalars().all())


@router.get("/deposits", response_model=list[RoiDepositRead])
async def read_roi_deposits(session: AsyncSession = Depends(get_session)) -> list[RoiDeposit]:
    return await _list_deposits(session)


@router.put("/deposits", response_model=list[RoiDepositRead])
async def replace_roi_deposits(
    payload: RoiDepositsSave, session: AsyncSession = Depends(get_session)
) -> list[RoiDeposit]:
    """Replace the whole ordered list in one transaction — the calculator
    always owns the complete set of rows, so there's no per-row CRUD state
    to keep in sync with reordering or deletion."""
    await session.execute(delete(RoiDeposit))
    session.add_all(
        RoiDeposit(name=item.name, amount=item.amount, rate=item.rate, position=position)
        for position, item in enumerate(payload.deposits)
    )
    await session.commit()
    return await _list_deposits(session)
