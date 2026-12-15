import type { Transaction, TransactionPurpose, TransactionType } from "@/types";

// An opening balance is money already on an account when tracking began. It
// moves the balance but is neither income nor spending, so the backend keeps
// it out of cash flow, the dashboard totals and every category view — and
// refuses it a category or splits (see backend schemas/transaction.py).

export function isOpeningBalance(transaction: Pick<Transaction, "purpose">): boolean {
  return transaction.purpose === "opening_balance";
}

export function canBeOpeningBalance(type: TransactionType): boolean {
  return type !== "transfer";
}

/** The `purpose` to send from the transaction form: only a change is sent,
 * so a dividend or trade edited here keeps the purpose it was created with. */
export function purposeForSubmit({
  openingBalance,
  type,
  previous,
}: {
  openingBalance: boolean;
  type: TransactionType;
  previous?: TransactionPurpose;
}): TransactionPurpose | undefined {
  if (openingBalance && canBeOpeningBalance(type)) return "opening_balance";
  if (previous === "opening_balance") return "ordinary";
  return previous ? undefined : "ordinary";
}
