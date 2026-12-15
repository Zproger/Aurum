import { AlertTriangle, ChevronDown, Eye, EyeOff, FileText } from "lucide-react";
import { lazy, Suspense, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Label, Select } from "@/components/ui/Input";
import type { LocalStatementDocument } from "@/hooks/useLocalStatementDocument";
import { translateCategoryName } from "@/lib/categoryLabels";
import { formatExactCurrency, formatTransactionDate } from "@/lib/format";
import { firstOperationPage, summarizeStatementRows, type StatementRowFilter } from "@/lib/statementReview";
import { cn } from "@/lib/utils";
import type { TranslationKey } from "@/lib/i18n";
import type { Category, StatementPreview, StatementRow, TransactionType } from "@/types";
import { Tabs } from "@/components/ui/Tabs";

// A card purchase the bank still holds: already spent, imported by default,
// but the user decides per row (see backend/app/importers/kaspi.py).
const BLOCKED_WARNING = "Blocked amount awaiting confirmation; imported as spent";

// pdf.js is large; it is downloaded only when a PDF statement is reviewed.
const PdfPreview = lazy(() => import("./PdfPreview").then((module) => ({ default: module.PdfPreview })));

const WARNING_KEYS: Record<string, TranslationKey> = {
  "Local OCR was used; review every row before importing": "statementImport.warning.ocrUsed",
  "OCR row requires explicit confirmation": "statementImport.warning.ocrConfirm",
  "Blocked amount is not a posted movement": "statementImport.warning.blocked",
  [BLOCKED_WARNING]: "statementImport.warning.blockedSpent",
  "Pending card amount is not a posted movement": "statementImport.warning.pending",
  "Statement contains pending amounts; they remain visible but are not imported": "statementImport.warning.pendingStatement",
  "Own-account transfer needs the other account and is not imported as income/expense":
    "statementImport.warning.ownTransfer",
  "Internal transfer needs both source and destination accounts": "statementImport.warning.internalTransfer",
  "Temporary reservation is not a posted cash movement": "statementImport.warning.reservation",
  "Trade settlement needs the broker trades report to avoid duplicate principal": "statementImport.warning.tradeSettlement",
  "Balance check passed: opening balance plus operations equals closing balance": "statementImport.warning.balancePassed",
  "Opening/closing balance was not found; reconciliation was not possible": "statementImport.warning.balanceUnavailable",
};

function localizedWarning(
  warning: string,
  language: "ru" | "en",
  t: (key: TranslationKey, params?: Record<string, string | number>) => string
) {
  const exactKey = WARNING_KEYS[warning];
  if (exactKey) return t(exactKey);
  if (warning.startsWith("Balance check failed:")) return t("statementImport.warning.balanceFailed");
  return language === "en" ? warning : t("statementImport.warning.unknown");
}

type RowEditorProps = {
  categories: Category[];
  currencyOptions: string[];
  index: number;
  row: StatementRow;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  updateAccountAmount: (index: number, amount: string) => void;
  updateRow: (index: number, patch: Partial<StatementRow>) => void;
};

/** A row is either decided by the parser or left to the user: OCR scans need
 * every row confirmed, and a held card amount is the user's call. */
function canToggle(preview: StatementPreview, row: StatementRow) {
  return preview.requires_row_confirmation || row.warning === BLOCKED_WARNING;
}

function categoryOptions(categories: Category[], row: StatementRow) {
  return categories.filter((category) => category.kind === (row.type === "income" ? "income" : "expense"));
}

/** Every field of one row, opened on demand from the compact list. Labels are
 * always visible here (one row at a time), and the grid reflows from one
 * column on phones to three on wide screens. */
function RowEditor({ categories, currencyOptions, index, row, t, updateAccountAmount, updateRow }: RowEditorProps) {
  const fieldId = (field: string) => `statement-row-${index}-${field}`;

  return (
    <div className="grid grid-cols-2 gap-3 border-t border-border bg-surface-2 p-3 xl:grid-cols-4" data-testid="statement-row-editor">
      <div className="min-w-0">
        <Label htmlFor={fieldId("date")}>{t("transactions.form.dateLabel")}</Label>
        <Input
          id={fieldId("date")}
          type="date"
          value={row.date}
          disabled={!row.importable}
          onChange={(event) => updateRow(index, { date: event.target.value })}
        />
      </div>
      <div className="min-w-0">
        <Label htmlFor={fieldId("type")}>{t("statementImport.type")}</Label>
        <Select
          id={fieldId("type")}
          value={row.type}
          disabled={!row.importable}
          onChange={(event) => updateRow(index, { type: event.target.value as TransactionType, category_id: null })}
        >
          <option value="income">{t("transactions.form.typeIncome")}</option>
          <option value="expense">{t("transactions.form.typeExpense")}</option>
        </Select>
      </div>
      <div className="col-span-2 min-w-0">
        <Label htmlFor={fieldId("description")}>{t("statementImport.operation")}</Label>
        <Input
          id={fieldId("description")}
          value={row.description}
          disabled={!row.importable}
          onChange={(event) => updateRow(index, { description: event.target.value })}
        />
        {row.security_symbol && <span className="mt-1 block text-xs text-text-muted">{row.security_symbol}</span>}
      </div>
      <div className="min-w-0">
        <Label htmlFor={fieldId("amount")}>{t("transactions.form.amountLabel")}</Label>
        <Input
          id={fieldId("amount")}
          type="number"
          step="0.01"
          min="0.01"
          value={row.amount}
          disabled={!row.importable}
          onChange={(event) => updateAccountAmount(index, event.target.value)}
        />
      </div>
      <div className="min-w-0">
        <Label htmlFor={fieldId("account-currency")}>{t("statementImport.accountCurrency")}</Label>
        <Select
          id={fieldId("account-currency")}
          value={row.account_currency.toUpperCase()}
          disabled={!row.importable}
          onChange={(event) =>
            updateRow(index, {
              account_currency: event.target.value,
              ...(event.target.value === row.currency ? { transaction_amount: row.amount } : {}),
            })
          }
        >
          {currencyOptions.map((code) => (
            <option key={code} value={code}>{code}</option>
          ))}
        </Select>
      </div>
      <div className="min-w-0">
        <Label htmlFor={fieldId("transaction-amount")}>{t("statementImport.transactionAmount")}</Label>
        <Input
          id={fieldId("transaction-amount")}
          type="number"
          step="0.01"
          min="0.01"
          value={row.transaction_amount}
          disabled={!row.importable}
          onChange={(event) => updateRow(index, { transaction_amount: event.target.value })}
        />
      </div>
      <div className="min-w-0">
        <Label htmlFor={fieldId("transaction-currency")}>{t("statementImport.transactionCurrency")}</Label>
        <Select
          id={fieldId("transaction-currency")}
          value={row.currency.toUpperCase()}
          disabled={!row.importable}
          onChange={(event) =>
            updateRow(index, {
              currency: event.target.value,
              ...(event.target.value === row.account_currency ? { transaction_amount: row.amount } : {}),
            })
          }
        >
          {currencyOptions.map((code) => (
            <option key={code} value={code}>{code}</option>
          ))}
        </Select>
      </div>
      <div className="col-span-2 min-w-0">
        <Label htmlFor={fieldId("category")}>{t("statementImport.category")}</Label>
        <Select
          id={fieldId("category")}
          value={row.category_id ?? ""}
          disabled={!row.importable}
          onChange={(event) => updateRow(index, { category_id: event.target.value ? Number(event.target.value) : null })}
        >
          <option value="">{t("transactions.form.noCategory")}</option>
          {categoryOptions(categories, row).map((category) => (
            <option key={category.id} value={category.id}>{translateCategoryName(category.name)}</option>
          ))}
        </Select>
      </div>

    </div>
  );
}

type RowItemProps = RowEditorProps & {
  expanded: boolean;
  language: "ru" | "en";
  onToggleExpanded: () => void;
  preview: StatementPreview;
};

/** One compact line per operation — include toggle, date and description,
 * category, signed amount — so a 40-row statement fits on a screen or two.
 * Everything else opens below the line on demand. */
function RowItem(props: RowItemProps) {
  const { categories, expanded, index, language, onToggleExpanded, preview, row, t, updateRow } = props;
  const toggleable = canToggle(preview, row);
  const sign = row.type === "income" ? "+" : "−";
  const foreign = row.currency.toUpperCase() !== row.account_currency.toUpperCase();
  const category = categories.find((item) => item.id === row.category_id);
  const warning = row.warning ? localizedWarning(row.warning, language, t) : null;
  const editorId = `statement-row-${index}-editor`;

  return (
    <li className={cn("min-w-0", !row.importable && "bg-surface-2/40")} data-testid="statement-review-row">
      <div className="flex min-w-0 items-center gap-3 px-3 py-2">
        {toggleable ? (
          <input
            type="checkbox"
            className="size-5 shrink-0 accent-[var(--selected)]"
            checked={row.importable}
            aria-label={t("statementImport.includeRowNamed", { name: row.description })}
            onChange={(event) => updateRow(index, { importable: event.target.checked })}
          />
        ) : (
          <span
            className={cn("size-2.5 shrink-0 rounded-full", row.importable ? "bg-success" : "bg-warning")}
            title={row.importable ? t("statementImport.ready") : warning ?? undefined}
            aria-hidden="true"
          />
        )}
        <div className="min-w-0 flex-1">
          {/* Two lines on phones, where the line is narrow; one on wider screens. */}
          <p className={cn("line-clamp-2 break-words text-sm font-medium sm:line-clamp-1", row.importable ? "text-text-primary" : "text-text-muted")}>
            {row.description}
          </p>
          <p className="flex min-w-0 items-center gap-1 text-caption text-text-muted">
            <span className="shrink-0">{formatTransactionDate(row.date)}</span>
            {/* Category is a select on wider screens; on phones its name sits here. */}
            <span className="truncate sm:hidden">· {category ? translateCategoryName(category.name) : t("transactions.form.noCategory")}</span>
            {warning && (
              <span className="flex min-w-0 items-center gap-1 text-warning">
                · <AlertTriangle size={12} aria-hidden="true" className="shrink-0" />
                <span className="truncate">{warning}</span>
              </span>
            )}
          </p>
        </div>
        <Select
          aria-label={t("statementImport.categoryFor", { name: row.description })}
          className="hidden !h-9 w-44 shrink-0 !text-xs sm:block"
          value={row.category_id ?? ""}
          disabled={!row.importable}
          onChange={(event) => updateRow(index, { category_id: event.target.value ? Number(event.target.value) : null })}
        >
          <option value="">{t("transactions.form.noCategory")}</option>
          {categoryOptions(categories, row).map((item) => (
            <option key={item.id} value={item.id}>{translateCategoryName(item.name)}</option>
          ))}
        </Select>
        {/* Fixed width keeps the category column aligned row to row. */}
        <div className="shrink-0 text-right sm:w-32">
          <p className={cn("text-sm font-semibold tabular-nums", row.type === "income" ? "text-success" : "text-text-primary")}>
            {sign}{formatExactCurrency(row.amount, row.account_currency.toUpperCase())}
          </p>
          {foreign && (
            <p className="text-caption tabular-nums text-text-muted">
              {formatExactCurrency(row.transaction_amount, row.currency.toUpperCase())}
            </p>
          )}
        </div>
        <button
          type="button"
          className="-mr-1 flex size-9 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          aria-expanded={expanded}
          aria-controls={editorId}
          aria-label={t("statementImport.editRow", { name: row.description })}
          onClick={onToggleExpanded}
        >
          <ChevronDown size={18} aria-hidden="true" className={cn("transition-transform", expanded && "rotate-180")} />
        </button>
      </div>
      {expanded && (
        <div id={editorId}>
          <RowEditor {...props} />
        </div>
      )}
    </li>
  );
}

type StatementReviewProps = {
  categories: Category[];
  currencyOptions: string[];
  document: LocalStatementDocument | null;
  language: "ru" | "en";
  preview: StatementPreview;
  rows: StatementRow[];
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  updateAccountAmount: (index: number, amount: string) => void;
  updateRow: (index: number, patch: Partial<StatementRow>) => void;
};

function DocumentPanel({
  document,
  startPage,
  t,
}: Pick<StatementReviewProps, "document" | "t"> & { startPage: number }) {
  return (
    <div className="flex min-h-[360px] flex-col overflow-hidden rounded-xl border border-border bg-surface-2">
      <div className="flex items-center gap-2 border-b border-border p-3 text-sm font-medium">
        <FileText size={18} aria-hidden="true" />
        <span className="min-w-0 truncate">{document?.fileName ?? t("statementImport.documentUnavailable")}</span>
      </div>
      {!document ? (
        <p className="p-4 text-sm text-text-muted">{t("statementImport.documentUnavailable")}</p>
      ) : document.kind === "pdf" ? (
        <>
          <Suspense fallback={<p className="p-4 text-sm text-text-muted" role="status">{t("common.loading")}</p>}>
            <PdfPreview file={document.file} startPage={startPage} />
          </Suspense>
          <a
            className="m-3 inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-surface-1"
            href={document.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("statementImport.openInNewTab")}
          </a>
        </>
      ) : document.kind === "image" ? (
        <div className="flex min-h-[360px] flex-1 items-start justify-center overflow-auto p-3">
          <img
            className="max-w-full object-contain"
            data-testid="statement-document"
            src={document.url}
            alt={t("statementImport.documentTitle")}
          />
        </div>
      ) : (
        <div className="grid flex-1 place-content-center gap-3 p-5 text-center">
          <p className="text-sm text-text-muted">{t("statementImport.documentFallback")}</p>
          <a
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-surface-1"
            href={document.url}
            download={document.fileName}
          >
            {t("statementImport.openDocument")}
          </a>
        </div>
      )}
    </div>
  );
}

export function StatementReview({
  categories,
  currencyOptions,
  document,
  language,
  preview,
  rows,
  t,
  updateAccountAmount,
  updateRow,
}: StatementReviewProps) {
  const [mobileTab, setMobileTab] = useState<"transactions" | "document">("transactions");
  const [documentVisible, setDocumentVisible] = useState(true);
  const [filter, setFilter] = useState<StatementRowFilter>("all");
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set());

  const summary = useMemo(() => summarizeStatementRows(rows, (row) => canToggle(preview, row)), [rows, preview]);
  const visible = filter === "attention" ? summary.attention : rows.map((_, index) => index);
  const rowProps = { categories, currencyOptions, language, preview, t, updateAccountAmount, updateRow };
  const currency = rows[0]?.account_currency.toUpperCase() ?? "KZT";
  // From the parser's rows, not the edited ones: page numbers never change.
  const startPage = useMemo(() => firstOperationPage(preview.rows), [preview.rows]);

  function toggleExpanded(index: number) {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function setAll(importable: boolean) {
    for (const index of summary.toggleable) updateRow(index, { importable });
  }

  return (
    <>
      {preview.warnings.map((warning) => (
        <p key={warning} className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
          {localizedWarning(warning, language, t)}
        </p>
      ))}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{t("statementImport.reviewTitle")}</h2>
        <Button
          className="hidden min-h-11 lg:inline-flex"
          variant="secondary"
          aria-controls="statement-document-panel"
          aria-expanded={documentVisible}
          onClick={() => setDocumentVisible((visible) => !visible)}
        >
          {documentVisible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
          {documentVisible ? t("statementImport.hideDocument") : t("statementImport.showDocument")}
        </Button>
      </div>

      <Tabs
        className="lg:hidden"
        appearance="solid"
        label={t("statementImport.reviewViews")}
        value={mobileTab}
        onChange={setMobileTab}
        items={[
          { value: "transactions", label: t("statementImport.transactionsTab"), id: "statement-transactions-tab", controls: "statement-transactions-panel" },
          { value: "document", label: t("statementImport.documentTab"), id: "statement-document-tab", controls: "statement-document-panel" },
        ]}
      />

      <div
        className={`grid w-full min-w-0 max-w-full items-start gap-4 ${documentVisible ? "lg:grid-cols-[minmax(0,3fr)_minmax(320px,2fr)]" : "lg:grid-cols-1"}`}
        data-testid="statement-review-layout"
      >
        <section
          id="statement-transactions-panel"
          className={`min-w-0 overflow-x-hidden rounded-xl border border-border bg-surface-1 ${mobileTab === "document" ? "hidden lg:block" : ""}`}
          style={{ contain: "inline-size paint" }}
          role="tabpanel"
          aria-labelledby="statement-transactions-tab"
        >
          {/* Summary and bulk actions stay above the list while it scrolls. */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border p-3 text-sm" data-testid="statement-review-summary">
            <p className="text-text-secondary">
              {t("statementImport.summaryIncluded", { included: summary.included, total: rows.length })}
            </p>
            <p className="tabular-nums text-success">+{formatExactCurrency(summary.income, currency)}</p>
            <p className="tabular-nums text-text-primary">−{formatExactCurrency(summary.expense, currency)}</p>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {summary.attention.length > 0 && (
                <Button
                  variant={filter === "attention" ? "primary" : "secondary"}
                  className="!min-h-9 !px-3 !text-xs"
                  aria-pressed={filter === "attention"}
                  onClick={() => setFilter(filter === "attention" ? "all" : "attention")}
                >
                  {t("statementImport.filterAttention", { count: summary.attention.length })}
                </Button>
              )}
              {summary.toggleable.length > 0 && (
                <>
                  <Button variant="secondary" className="!min-h-9 !px-3 !text-xs" onClick={() => setAll(true)}>
                    {t("statementImport.includeAll")}
                  </Button>
                  <Button variant="ghost" className="!min-h-9 !px-3 !text-xs" onClick={() => setAll(false)}>
                    {t("statementImport.excludeAll")}
                  </Button>
                </>
              )}
            </div>
          </div>
          <ul className="divide-y divide-border lg:max-h-[70vh] lg:overflow-y-auto" data-testid="statement-review-list">
            {visible.map((index) => (
              <RowItem
                key={index}
                {...rowProps}
                index={index}
                row={rows[index]}
                expanded={expanded.has(index)}
                onToggleExpanded={() => toggleExpanded(index)}
              />
            ))}
          </ul>
        </section>

        {documentVisible && (
          <aside
            id="statement-document-panel"
            className={`min-w-0 lg:sticky lg:top-4 ${mobileTab === "transactions" ? "hidden lg:block" : ""}`}
            role="tabpanel"
            aria-labelledby="statement-document-tab"
          >
            <DocumentPanel document={document} startPage={startPage} t={t} />
          </aside>
        )}
      </div>
    </>
  );
}
