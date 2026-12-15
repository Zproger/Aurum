"""Opening balances: money already on an account when tracking began.

Such a row moves the account balance like any income/expense, but it is
neither earning nor spending, so it stays out of cash flow, the dashboard's
month totals and every category-based view.
"""
from decimal import Decimal

from httpx import AsyncClient

from tests.helpers import money, txn_payload


def _opening(account_id: int, **overrides) -> dict:
    fields = {
        "type": "income",
        "amount": "5000.00",
        "purpose": "opening_balance",
        "description": "Opening balance",
        "date": "2026-08-01",
    }
    fields.update(overrides)
    return txn_payload(account_id, **fields)


async def _balance(client: AsyncClient) -> Decimal:
    return money((await client.get("/accounts")).json()[0]["balance"])


async def test_opening_balance_moves_the_account_balance(client: AsyncClient, account_id):
    before = await _balance(client)
    created = await client.post("/transactions", json=_opening(account_id))
    assert created.status_code == 201, created.text
    assert created.json()["purpose"] == "opening_balance"
    assert await _balance(client) == before + Decimal("5000.00")


async def test_opening_balance_is_not_income_on_dashboard_or_cash_flow(
    client: AsyncClient, account_id, categories
):
    salary = categories["Salary"]["id"]
    await client.post("/transactions", json=_opening(account_id))
    await client.post(
        "/transactions",
        json=txn_payload(account_id, type="income", amount="300.00", category_id=salary, date="2026-08-05"),
    )

    summary = (await client.get("/dashboard/summary", params={"year": 2026, "month": 8})).json()
    assert money(summary["real_income"]) == Decimal("300.00")

    flow = (await client.get("/cash-flow", params={"start_date": "2026-08-01", "end_date": "2026-08-31"})).json()
    assert money(flow["total_income"]) == Decimal("300.00")


async def test_negative_opening_balance_is_not_spending(client: AsyncClient, account_id):
    # A card that already carried debt: recorded as an expense-type opening balance.
    await client.post("/transactions", json=_opening(account_id, type="expense", amount="700.00"))

    summary = (await client.get("/dashboard/summary", params={"year": 2026, "month": 8})).json()
    assert money(summary["spent"]) == 0
    assert summary["spending_by_category"] == []


async def test_opening_balance_rejects_a_category(client: AsyncClient, account_id, categories):
    response = await client.post(
        "/transactions", json=_opening(account_id, category_id=categories["Salary"]["id"])
    )
    assert response.status_code == 422


async def test_marking_an_existing_row_clears_its_category(client: AsyncClient, account_id, categories):
    salary = categories["Salary"]["id"]
    created = (
        await client.post(
            "/transactions",
            json=txn_payload(account_id, type="income", amount="5000.00", category_id=salary, date="2026-08-01"),
        )
    ).json()

    # Keeping the category is refused: the row would leak into category reports.
    kept = await client.patch(f"/transactions/{created['id']}", json={"purpose": "opening_balance"})
    assert kept.status_code == 400

    marked = await client.patch(
        f"/transactions/{created['id']}", json={"purpose": "opening_balance", "category_id": None}
    )
    assert marked.status_code == 200, marked.text
    assert marked.json()["category_id"] is None

    summary = (await client.get("/dashboard/summary", params={"year": 2026, "month": 8})).json()
    assert money(summary["real_income"]) == 0

    # Turning it back into an ordinary row is always allowed.
    restored = await client.patch(f"/transactions/{created['id']}", json={"purpose": "ordinary"})
    assert restored.status_code == 200
    assert restored.json()["purpose"] == "ordinary"


async def test_opening_balance_cannot_be_a_transfer(client: AsyncClient, account_id):
    other = (await client.post("/accounts", json={"name": "Savings", "type": "savings", "currency": "USD"})).json()
    response = await client.post(
        "/transactions",
        json=_opening(account_id, type="transfer", transfer_account_id=other["id"], transfer_amount="1.00"),
    )
    assert response.status_code == 422


async def test_rules_never_categorize_an_opening_balance(client: AsyncClient, account_id, categories):
    salary = categories["Salary"]["id"]
    await client.post(
        "/categorization-rules", json={"name": "Opening", "pattern": "opening", "category_id": salary}
    )

    created = (await client.post("/transactions", json=_opening(account_id))).json()
    assert created["category_id"] is None

    applied = (await client.post("/categorization-rules/apply", params={"dry_run": "false"})).json()
    assert applied["written"] == 0
    assert (await client.get("/transactions")).json()["items"][0]["category_id"] is None
