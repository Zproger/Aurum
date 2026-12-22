from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class RoiDepositItem(BaseModel):
    name: str | None = Field(default=None, max_length=150)
    amount: Decimal | None = Field(default=None, ge=0)
    rate: Decimal | None = Field(default=None, ge=0)


class RoiDepositsSave(BaseModel):
    deposits: list[RoiDepositItem] = Field(default_factory=list, max_length=100)


class RoiDepositRead(RoiDepositItem):
    model_config = ConfigDict(from_attributes=True)

    id: int
