"""Saved Yield-calculator deposits (/api/roi/deposits)."""
from decimal import Decimal

from httpx import AsyncClient

from tests.helpers import money


async def test_deposits_start_empty(client: AsyncClient):
    resp = await client.get("/roi/deposits")
    assert resp.status_code == 200
    assert resp.json() == []


async def test_replace_deposits_persists_order_and_partial_blanks(client: AsyncClient):
    save = await client.put(
        "/roi/deposits",
        json={
            "deposits": [
                {"name": "Основной", "amount": "100000", "rate": "12.5"},
                {"name": "Накопительный", "amount": None, "rate": "8"},
                {"amount": "50000.25", "rate": None},
            ]
        },
    )
    assert save.status_code == 200
    saved = save.json()
    assert len(saved) == 3
    assert saved[0]["name"] == "Основной"
    assert money(saved[0]["amount"]) == Decimal("100000.00")
    assert money(saved[0]["rate"]) == Decimal("12.5")
    assert saved[1]["name"] == "Накопительный"
    assert saved[1]["amount"] is None
    assert saved[2]["name"] is None
    assert money(saved[1]["rate"]) == Decimal("8")
    assert money(saved[2]["amount"]) == Decimal("50000.25")
    assert saved[2]["rate"] is None

    refetched = (await client.get("/roi/deposits")).json()
    assert [row["id"] for row in refetched] == [row["id"] for row in saved]


async def test_replace_deposits_replaces_previous_list(client: AsyncClient):
    await client.put(
        "/roi/deposits", json={"deposits": [{"name": "Старый", "amount": "1000", "rate": "5"}]}
    )
    replace = await client.put(
        "/roi/deposits", json={"deposits": [{"name": "Новый", "amount": "2000", "rate": "10"}]}
    )
    assert replace.status_code == 200
    rows = (await client.get("/roi/deposits")).json()
    assert len(rows) == 1
    assert rows[0]["name"] == "Новый"
    assert money(rows[0]["amount"]) == Decimal("2000.00")
    assert money(rows[0]["rate"]) == Decimal("10")


async def test_replace_deposits_rejects_negative_values(client: AsyncClient):
    resp = await client.put("/roi/deposits", json={"deposits": [{"amount": "-10", "rate": "5"}]})
    assert resp.status_code == 422


async def test_backup_roundtrip_preserves_roi_deposits(client: AsyncClient):
    await client.put(
        "/roi/deposits",
        json={
            "deposits": [
                {"name": "Основной", "amount": "1000", "rate": "7.5"},
                {"name": "Накопительный", "amount": "500", "rate": "3"},
            ]
        },
    )
    payload = (await client.get("/backup/export")).json()
    assert len(payload["roi_deposits"]) == 2

    assert (await client.post("/backup/import", json=payload)).status_code == 200
    rows = (await client.get("/roi/deposits")).json()
    assert len(rows) == 2
    assert rows[0]["name"] == "Основной"
    assert rows[1]["name"] == "Накопительный"
    assert money(rows[0]["amount"]) == Decimal("1000.00")
    assert money(rows[1]["rate"]) == Decimal("3")
