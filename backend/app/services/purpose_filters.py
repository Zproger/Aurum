"""Which transaction purposes count as income/expense in totals.

A transaction always moves its account's balance, but some purposes are not
earning or spending: an investment trade only swaps cash for a security, and
an opening balance only records money that was already there before tracking
began. Totals such as cash flow and the dashboard's month income/expense
skip them through one shared filter, so a new non-operating purpose is added
in exactly one place.

Category-based views (budgets, reports, the spending breakdown) need no filter
for opening balances: those rows never carry a category (see
opening_balance_rule_violation in schemas/transaction.py).
"""
from sqlalchemy import ColumnElement

from app.models.enums import TransactionPurpose
from app.models.transaction import Transaction

NON_OPERATING_PURPOSES: tuple[TransactionPurpose, ...] = (
    TransactionPurpose.INVESTMENT_TRADE,
    TransactionPurpose.OPENING_BALANCE,
)


def counts_as_income_or_expense() -> ColumnElement[bool]:
    """WHERE clause keeping only rows that are real income or spending."""
    return Transaction.purpose.not_in(NON_OPERATING_PURPOSES)
