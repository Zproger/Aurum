import type { StatementRow } from "@/types";

export type StatementRowFilter = "all" | "attention";

export type StatementRowSummary = {
  /** Rows that will be imported. */
  included: number;
  /** Sums of the included rows in account currency, both positive. */
  income: number;
  expense: number;
  /** Indexes of rows the user should look at: skipped by the parser or carrying a warning. */
  attention: number[];
  /** Indexes of rows whose "import" checkbox the user may flip. */
  toggleable: number[];
};

/** Totals and lists for the review header, computed once per edit so a long
 * statement does not re-scan rows for every rendered line. */
export function summarizeStatementRows(
  rows: StatementRow[],
  canToggle: (row: StatementRow) => boolean
): StatementRowSummary {
  const summary: StatementRowSummary = { included: 0, income: 0, expense: 0, attention: [], toggleable: [] };
  rows.forEach((row, index) => {
    if (row.importable) {
      summary.included += 1;
      const amount = Number(row.amount) || 0;
      if (row.type === "income") summary.income += amount;
      else summary.expense += amount;
    }
    if (!row.importable || row.warning) summary.attention.push(index);
    if (canToggle(row)) summary.toggleable.push(index);
  });
  return summary;
}

/**
 * The PDF page holding the first parsed operation, from importers'
 * `source_row` ("page 2, operation 1"). Bank statements open with a cover
 * page of owner details and period totals (Kaspi Gold does); the preview
 * starts at the operations instead. Returns 1 when no row names a page.
 */
export function firstOperationPage(rows: StatementRow[]): number {
  let first = Number.POSITIVE_INFINITY;
  for (const row of rows) {
    const match = /\bpage (\d+)\b/i.exec(row.source_row);
    if (match) first = Math.min(first, Number(match[1]));
  }
  return Number.isFinite(first) && first > 0 ? first : 1;
}
