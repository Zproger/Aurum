import { Dialog } from "@/components/ui/Dialog";
import { getCategoryIcon } from "@/lib/icons";
import { formatReportingAmount, formatPercent } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { translateCategoryName } from "@/lib/categoryLabels";
import { categoryColor, tintBackground } from "@/lib/categoryColor";

interface CategoryBreakdownChild {
  category_id: number;
  name: string;
  color: string;
  icon: string | null;
  // In `currency`; null when the backend had no rate to convert it.
  amount: string | null;
}

interface CategoryBreakdownModalProps {
  open: boolean;
  onClose: () => void;
  categoryId: number;
  categoryName: string;
  totalAmount: string | null;
  /** The reporting currency the parent response says its amounts are in. */
  currency: string;
  children: CategoryBreakdownChild[];
}

/** Shows how a parent category's total splits across its subcategories — a
 * modal rather than an inline expansion, since a category with many
 * subcategories (or many split-across purchases) would otherwise push the
 * Dashboard's donut/list layout out of alignment as rows grow taller. Shared
 * between the Dashboard breakdown and the Reports category ranking, which
 * expose the same shape (see services/category_rollup.py's
 * CategoryRollupChildItem). */
export function CategoryBreakdownModal({
  open,
  onClose,
  categoryId,
  categoryName,
  totalAmount,
  currency,
  children,
}: CategoryBreakdownModalProps) {
  const { t } = useTranslation();
  const total = Number(totalAmount);

  return (
    <Dialog open={open} onClose={onClose} title={translateCategoryName(categoryName)}>
      <div className="mb-3 flex items-center justify-between border-b border-gridline pb-3 text-sm">
        <span className="text-text-muted">{t("reports.categoryBreakdownTotalLabel")}</span>
        <span className="font-semibold tabular-nums text-text-primary">{formatReportingAmount(totalAmount, currency)}</span>
      </div>
      <ul className="divide-y divide-gridline">
        {children.map((child) => {
          const Icon = getCategoryIcon(child.icon);
          const percent = total && child.amount !== null ? (Number(child.amount) / total) * 100 : null;
          const label = child.category_id === categoryId ? t("reports.directSpendLabel") : translateCategoryName(child.name);
          return (
            <li key={child.category_id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: tintBackground(categoryColor(child.color)) }}
              >
                <Icon size={15} style={{ color: categoryColor(child.color) }} />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-text-primary">{label}</span>
              <span className="w-9 shrink-0 text-right text-xs text-text-muted tabular-nums">
                {percent === null ? "—" : `${formatPercent(percent)}`}
              </span>
              <span className="shrink-0 text-sm font-medium tabular-nums text-text-primary">
                {formatReportingAmount(child.amount, currency)}
              </span>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}
