import { useState } from "react";
import { Link } from "react-router-dom";
import { SquareDivide } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { CategoryBreakdownModal } from "@/components/categories/CategoryBreakdownModal";
import { useTransactions } from "@/hooks/useTransactions";
import { getCategoryIcon } from "@/lib/icons";
import { formatCurrency, formatTransactionDate } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { translateCategoryName } from "@/lib/categoryLabels";
import { cn } from "@/lib/utils";
import type { CategoryBreakdownItem } from "@/types";

interface CategoryBreakdownCardProps {
  title: string;
  emptyMessage: string;
  items: CategoryBreakdownItem[];
  year: number;
  month: number;
  /** Which transaction type feeds this breakdown — also scopes the list of
   * transactions shown when a slice/row is selected. */
  kind: "expense" | "income";
}

function DonutTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: CategoryBreakdownItem }> }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-surface-1 px-3 py-2 text-sm shadow-md">
      <p className="font-medium text-text-primary">{translateCategoryName(item.name)}</p>
      <p className="text-text-secondary">
        {formatCurrency(item.amount)} · {item.percent.toFixed(1)}%
      </p>
    </div>
  );
}

/** Shared donut + category list used for both "Spending by category" and
 * "Income by category" on the Dashboard. Clicking a slice or a row selects
 * that category and reveals its transactions underneath, filling the empty
 * space below the chart instead of navigating away. */
export function CategoryBreakdownCard({ title, emptyMessage, items, year, month, kind }: CategoryBreakdownCardProps) {
  const { t } = useTranslation();
  // The breakdown lives in a modal, not expanded inline — a category with
  // many subcategories (or many split purchases) would otherwise push this
  // row taller than the fixed-height donut next to it, throwing the
  // side-by-side layout out of alignment.
  const [breakdownItem, setBreakdownItem] = useState<CategoryBreakdownItem | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const hasData = items.length > 0;
  // Derive the selected item from the current list so a month switch (or a
  // category disappearing from the breakdown) drops the selection cleanly
  // without an extra effect synchronizing state.
  const selectedItem =
    items.find((item) => item.category_id !== null && item.category_id === selectedCategoryId) ?? null;
  const { data: transactions, isLoading: isLoadingTransactions } = useTransactions(
    {
      year,
      month,
      category_id: selectedItem?.category_id ?? undefined,
      include_subcategories: true,
      type: kind,
      sort: "date_desc",
      page: 1,
      page_size: 50,
    },
    selectedItem !== null
  );
  // Recharts needs a numeric dataKey — API amounts arrive as strings (Decimal
  // is serialized as string to avoid float precision loss).
  const chartData = items.map((item) => ({ ...item, amount: Number(item.amount) }));

  function toggleCategory(item: CategoryBreakdownItem) {
    if (item.category_id === null) return;
    setSelectedCategoryId((current) => (current === item.category_id ? null : item.category_id));
  }

  function handlePieClick(entry: unknown) {
    const raw = ((entry as { payload?: CategoryBreakdownItem })?.payload ?? entry) as
      | CategoryBreakdownItem
      | undefined;
    if (raw && raw.category_id !== null) toggleCategory(raw);
  }

  return (
    <Card className="select-none caret-transparent">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <p className="py-10 text-center text-sm text-text-muted">{emptyMessage}</p>
        ) : (
          <>
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
              <div className="h-56 w-56 shrink-0 sm:h-64 sm:w-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="amount"
                      nameKey="name"
                      innerRadius="62%"
                      outerRadius="100%"
                      paddingAngle={2}
                      stroke="var(--surface-1)"
                      strokeWidth={2}
                      isAnimationActive={false}
                      onClick={handlePieClick}
                    >
                      {items.map((item) => (
                        <Cell
                          key={item.category_id ?? "other"}
                          fill={item.color}
                          fillOpacity={
                            selectedCategoryId !== null && selectedCategoryId !== item.category_id ? 0.35 : 1
                          }
                          style={{ cursor: item.category_id === null ? "default" : "pointer" }}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<DonutTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="w-full min-w-0 flex-1 divide-y divide-gridline">
                {items.map((item) => {
                  const Icon = getCategoryIcon(item.icon);
                  const hasChildren = item.children.length > 0;
                  const isClickable = item.category_id !== null;
                  const isSelected = isClickable && selectedCategoryId === item.category_id;
                  return (
                    <li
                      key={item.category_id ?? "other"}
                      className="flex items-center gap-1 py-1 first:pt-0 last:pb-0"
                    >
                      {/* Fixed-width slot on every row, populated or not — the
                          amount column at the row's end must stay flush right
                          the same way whether or not this row has a
                          breakdown to open. */}
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                        {hasChildren && (
                          <button
                            type="button"
                            aria-label={t("common.expand")}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => setBreakdownItem(item)}
                            className="rounded-md p-0.5 text-text-muted hover:bg-surface-2 hover:text-text-primary"
                          >
                            <SquareDivide size={15} />
                          </button>
                        )}
                      </span>
                      <button
                        type="button"
                        disabled={!isClickable}
                        aria-pressed={isClickable ? isSelected : undefined}
                        // Mouse clicks shouldn't leave focus on the row (which
                        // can render a blinking text caret in caret-browsing
                        // mode); keyboard activation still works normally.
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => toggleCategory(item)}
                        className={cn(
                          "flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 py-1.5 text-left transition-colors",
                          isClickable && "hover:bg-surface-2",
                          isSelected && "bg-surface-2"
                        )}
                      >
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: `${item.color}26` }}
                        >
                          <Icon size={14} style={{ color: item.color }} />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm text-text-primary">
                          {translateCategoryName(item.name)}
                        </span>
                        <span className="shrink-0 text-sm font-medium tabular-nums text-text-primary">
                          {formatCurrency(item.amount)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {selectedItem && (
              <div className="mt-5 border-t border-gridline pt-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="min-w-0 truncate text-xs font-semibold uppercase tracking-wide text-text-muted">
                    {t("dashboard.categoryTransactionsTitle", {
                      category: translateCategoryName(selectedItem.name),
                    })}
                  </h4>
                  <Link
                    to={`/transactions/${kind}?year=${year}&month=${month}&category_id=${selectedItem.category_id}`}
                    className="shrink-0 text-xs font-medium text-series-1 hover:underline"
                  >
                    {t("dashboard.allTransactionsLink")}
                  </Link>
                </div>
                {isLoadingTransactions ? (
                  <p className="py-4 text-center text-sm text-text-muted">{t("common.loading")}</p>
                ) : !transactions?.items.length ? (
                  <p className="py-4 text-center text-sm text-text-muted">
                    {t("dashboard.noCategoryTransactions")}
                  </p>
                ) : (
                  <ul className="divide-y divide-gridline">
                    {transactions.items.map((tx) => {
                      const isExpense = tx.type === "expense";
                      const Icon = getCategoryIcon(tx.category?.icon ?? selectedItem.icon);
                      const color = tx.category?.color ?? selectedItem.color;
                      return (
                        <li key={tx.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                            style={{ backgroundColor: `${color}26` }}
                          >
                            <Icon size={15} style={{ color }} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm text-text-primary">{tx.description}</span>
                            <span className="block truncate text-xs text-text-muted">
                              {formatTransactionDate(tx.date)} · {tx.account.name}
                            </span>
                          </span>
                          <span
                            className={cn(
                              "shrink-0 text-sm font-medium tabular-nums",
                              isExpense ? "text-text-primary" : "text-success"
                            )}
                          >
                            {isExpense ? "-" : "+"}
                            {formatCurrency(Number(tx.amount))}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>

      {breakdownItem && breakdownItem.category_id !== null && (
        <CategoryBreakdownModal
          open
          onClose={() => setBreakdownItem(null)}
          categoryId={breakdownItem.category_id}
          categoryName={breakdownItem.name}
          totalAmount={breakdownItem.amount}
          children={breakdownItem.children}
        />
      )}
    </Card>
  );
}
