import { describe, expect, it } from "vitest";
import type { StatementRow } from "@/types";
import { firstOperationPage, summarizeStatementRows } from "./statementReview";

function row(patch: Partial<StatementRow>): StatementRow {
  return {
    source_row: "page 1, operation 1",
    external_id: "x",
    date: "2026-12-01",
    type: "expense",
    amount: "10.00",
    account_currency: "KZT",
    currency: "KZT",
    transaction_amount: "10.00",
    description: "Test",
    details: null,
    purpose: "ordinary",
    security_symbol: null,
    category_id: null,
    importable: true,
    warning: null,
    matched_rule: null,
    ...patch,
  };
}

describe("summarizeStatementRows", () => {
  it("totals included rows and lists rows that need a look", () => {
    const rows = [
      row({ type: "income", amount: "100.50" }),
      row({ amount: "40.25" }),
      row({ amount: "999.00", importable: false, warning: "Pending" }),
      row({ amount: "5.00", warning: "Blocked" }),
    ];
    const summary = summarizeStatementRows(rows, (item) => item.warning === "Blocked");
    expect(summary.included).toBe(3);
    expect(summary.income).toBeCloseTo(100.5);
    expect(summary.expense).toBeCloseTo(45.25);
    expect(summary.attention).toEqual([2, 3]);
    expect(summary.toggleable).toEqual([3]);
  });
});

describe("firstOperationPage", () => {
  it("skips a cover page without operations", () => {
    expect(firstOperationPage([row({ source_row: "page 3, operation 9" }), row({ source_row: "page 2, operation 1" })])).toBe(2);
  });

  it("falls back to the first page", () => {
    expect(firstOperationPage([])).toBe(1);
    expect(firstOperationPage([row({ source_row: "row 4" })])).toBe(1);
  });
});
