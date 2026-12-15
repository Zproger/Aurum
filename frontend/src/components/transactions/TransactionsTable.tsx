import { useState } from "react";
import { ArrowLeftRight, CalendarSearch, MoreHorizontal, Pencil, SquareDivide, StickyNote, Trash2 } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { getCategoryIcon } from "@/lib/icons";
import { formatExactCurrency, formatTransactionDate } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { categoryPath, translateCategoryName } from "@/lib/categoryLabels";
import { isOpeningBalance } from "@/lib/openingBalance";
import { useCategories } from "@/hooks/useCategories";
import { useAccounts } from "@/hooks/useAccounts";
import type { Transaction } from "@/types";
import { IconButton } from "@/components/ui/IconButton";
import { categoryColor, tintBackground } from "@/lib/categoryColor";

interface TransactionsTableProps {
  items: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  /** Present only while showing search results, which span every month —
   * lets a row's date carry the year and offers a way to jump back to
   * browsing that transaction's month instead of just listing it flat. */
  onJumpToMonth?: (transaction: Transaction) => void;
}

export function TransactionsTable({ items, onEdit, onDelete, onJumpToMonth }: TransactionsTableProps) {
  const { t } = useTranslation();
  const { data: categories } = useCategories();
  const { data: accounts } = useAccounts(true);
  const [noteTransaction, setNoteTransaction] = useState<Transaction | null>(null);
  const [actionsTransaction, setActionsTransaction] = useState<Transaction | null>(null);

  // Mobile action sheet: closes itself before running the chosen action, so
  // a following dialog (edit form, delete confirmation) is not stacked on it.
  function runAction(action: (transaction: Transaction) => void) {
    const transaction = actionsTransaction;
    setActionsTransaction(null);
    if (transaction) action(transaction);
  }
  const sheetButton =
    "flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-text-primary hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus";

  if (items.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-text-muted">
        {onJumpToMonth ? t("transactions.searchNoneFound") : t("transactions.noneFound")}
      </p>
    );
  }

  return (
    <>
      <ul className="divide-y divide-gridline">
        {items.map((tx) => {
          const isTransfer = tx.type === "transfer";
          const isExpense = tx.type === "expense";
          const isSplit = tx.splits.length > 0;
          const Icon = isTransfer ? ArrowLeftRight : isSplit ? SquareDivide : getCategoryIcon(tx.category?.icon);
          const color = isTransfer || isSplit ? "var(--text-muted)" : categoryColor(tx.category?.color);
          const categoryLabel = isSplit
            ? tx.splits.map((split) => (split.category ? translateCategoryName(split.category.name) : "?")).join(" + ")
            : tx.category
              ? categoryPath(tx.category, categories)
              : isOpeningBalance(tx)
              ? t("transactions.openingBalanceLabel")
              : null;
          const destinationAccount = accounts?.find((account) => account.id === tx.transfer_account_id);

          return (
            <li key={tx.id} className="group flex items-center gap-3 py-3">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: tintBackground(color) }}
              >
                <Icon size={16} style={{ color }} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-text-primary">{tx.description}</span>
                <span className="block truncate text-xs text-text-muted">
                  {formatTransactionDate(tx.date, Boolean(onJumpToMonth))} · {tx.account.name}
                  {isTransfer && tx.transfer_account_id ? ` ${t("transactions.transferSuffix")}` : ""}
                  {categoryLabel ? ` · ${categoryLabel}` : ""}
                  {tx.tags.length > 0 ? ` · ${tx.tags.map((tag) => tag.name).join(", ")}` : ""}
                </span>
              </span>

              <span className="flex shrink-0 flex-col items-end tabular-nums">
                <span className={`text-sm font-medium ${
                  isTransfer ? "text-text-muted" : isExpense || isOpeningBalance(tx) ? "text-text-primary" : "text-success"
                }`}>
                  {isTransfer ? "" : isExpense ? "-" : "+"}
                  {formatExactCurrency(tx.amount, tx.account.currency)}
                  {isTransfer && tx.transfer_amount && destinationAccount
                    ? ` → ${formatExactCurrency(tx.transfer_amount, destinationAccount.currency)}`
                    : ""}
                </span>
                {tx.currency.toUpperCase() !== tx.account.currency.toUpperCase() && (
                  <span className="text-caption text-text-muted">{t("transactions.originalAmount", { amount: tx.transaction_amount, currency: tx.currency })}</span>
                )}
                {tx.base_amount_kzt && tx.account.currency.toUpperCase() !== "KZT" && (
                  <span className="text-caption text-text-muted">≈ {formatExactCurrency(tx.base_amount_kzt, "KZT")}</span>
                )}
              </span>

              {/* Phones: one "⋯" button instead of up to four 44px icons, which
               * left the description only a few characters. */}
              <IconButton
                className="sm:hidden"
                label={t("common.actionFor", { action: t("common.moreActions"), name: tx.description })}
                aria-haspopup="dialog"
                onClick={() => setActionsTransaction(tx)}
              >
                <MoreHorizontal size={18} aria-hidden="true" />
              </IconButton>
              <span className="hidden shrink-0 sm:flex">
                {onJumpToMonth && (
                  <IconButton
                    label={t("common.actionFor", { action: t("transactions.jumpToMonth"), name: tx.description })}
                    onClick={() => onJumpToMonth(tx)}
                  >
                    <CalendarSearch size={15} aria-hidden="true" />
                  </IconButton>
                )}
                {tx.notes && (
                  <IconButton
                    label={t("common.actionFor", { action: t("transactions.viewNote"), name: tx.description })}
                    onClick={() => setNoteTransaction(tx)}
                  >
                    <StickyNote size={15} aria-hidden="true" />
                  </IconButton>
                )}
                <IconButton
                  label={t("common.actionFor", { action: t("common.edit"), name: tx.description })}
                  onClick={() => onEdit(tx)}
                >
                  <Pencil size={15} aria-hidden="true" />
                </IconButton>
                <IconButton
                  label={t("common.actionFor", { action: t("common.delete"), name: tx.description })}
                  onClick={() => onDelete(tx)}
                  tone="danger"
                >
                  <Trash2 size={15} aria-hidden="true" />
                </IconButton>
              </span>
            </li>
          );
        })}
      </ul>

      <Dialog
        open={actionsTransaction !== null}
        onClose={() => setActionsTransaction(null)}
        title={actionsTransaction?.description ?? t("common.moreActions")}
      >
        <div className="-mx-2 flex flex-col">
          {onJumpToMonth && (
            <button type="button" className={sheetButton} onClick={() => runAction(onJumpToMonth)}>
              <CalendarSearch size={18} aria-hidden="true" className="text-text-muted" />
              {t("transactions.jumpToMonth")}
            </button>
          )}
          {actionsTransaction?.notes && (
            <button type="button" className={sheetButton} onClick={() => runAction(setNoteTransaction)}>
              <StickyNote size={18} aria-hidden="true" className="text-text-muted" />
              {t("transactions.viewNote")}
            </button>
          )}
          <button type="button" className={sheetButton} onClick={() => runAction(onEdit)}>
            <Pencil size={18} aria-hidden="true" className="text-text-muted" />
            {t("common.edit")}
          </button>
          <button type="button" className={`${sheetButton} text-danger`} onClick={() => runAction(onDelete)}>
            <Trash2 size={18} aria-hidden="true" />
            {t("common.delete")}
          </button>
        </div>
      </Dialog>

      <Dialog
        open={noteTransaction !== null}
        onClose={() => setNoteTransaction(null)}
        title={t("transactions.noteDialogTitle")}
      >
        <p className="whitespace-pre-wrap text-sm text-text-primary">{noteTransaction?.notes}</p>
      </Dialog>
    </>
  );
}
