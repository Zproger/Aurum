import { ArrowLeftRight, CalendarCheck, Pencil, Trash2, Repeat } from "lucide-react";
import { getCategoryIcon } from "@/lib/icons";
import { formatExactCurrency, getIntlLocale } from "@/lib/format";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import { translateCategoryName } from "@/lib/categoryLabels";
import type { RecurringTransaction } from "@/types";
import { IconButton } from "@/components/ui/IconButton";
import { categoryColor, tintBackground } from "@/lib/categoryColor";
import { EmptyState } from "@/components/ui/EmptyState";

interface RecurringListProps {
  /** Starts creating the first item from the empty state. */
  onAdd?: () => void;
  items: RecurringTransaction[];
  onPost: (item: RecurringTransaction) => void;
  onEdit: (item: RecurringTransaction) => void;
  onDelete: (item: RecurringTransaction) => void;
  isPosting: boolean;
}

function formatDueDate(isoDate: string): string {
  return new Intl.DateTimeFormat(getIntlLocale(), { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(`${isoDate}T00:00:00`)
  );
}

export function RecurringList({ items, onPost, onEdit, onDelete, isPosting, onAdd }: RecurringListProps) {
  const { t } = useTranslation();

  if (items.length === 0) {
    return <EmptyState icon={Repeat} message={t("recurring.empty")} onAdd={onAdd} />;
  }

  return (
    <ul className="divide-y divide-gridline">
      {items.map((item) => {
        const isTransfer = item.type === "transfer";
        const isExpense = item.type === "expense";
        const Icon = isTransfer ? ArrowLeftRight : getCategoryIcon(item.category_icon);
        const color = isTransfer ? "var(--text-muted)" : categoryColor(item.category_color);

        return (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: tintBackground(color) }}
            >
              <Icon size={16} style={{ color }} />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-text-primary">{item.description}</span>
              <span className="flex flex-wrap items-center gap-x-1 truncate text-xs text-text-muted">
                <span>{t(`recurring.frequency.${item.frequency}` as TranslationKey)}</span>
                {item.category_name && <span>· {translateCategoryName(item.category_name)}</span>}
                <span style={{ color: item.is_due ? "var(--danger)" : "var(--text-muted)" }}>
                  ·{" "}
                  {item.is_due
                    ? item.days_until_due < 0
                      ? t("recurring.overdueDays", { days: Math.abs(item.days_until_due) })
                      : t("recurring.dueToday")
                    : t("recurring.dueInDays", { days: item.days_until_due, date: formatDueDate(item.next_due_date) })}
                </span>
              </span>
            </span>

            <span
              className={`shrink-0 text-sm font-medium tabular-nums ${
                isTransfer ? "text-text-muted" : isExpense ? "text-text-primary" : "text-success"
              }`}
            >
              {isTransfer ? "" : isExpense ? "-" : "+"}
              {formatExactCurrency(item.amount)}
            </span>

            <span className="flex shrink-0">
              <IconButton
                label={t("common.actionFor", { action: t("recurring.postLabel"), name: item.description })}
                disabled={isPosting}
                onClick={() => onPost(item)}
                tone="success"
              >
                <CalendarCheck size={15} aria-hidden="true" />
              </IconButton>
              <IconButton
                label={t("common.actionFor", { action: t("common.edit"), name: item.description })}
                onClick={() => onEdit(item)}
              >
                <Pencil size={15} aria-hidden="true" />
              </IconButton>
              <IconButton
                label={t("common.actionFor", { action: t("common.delete"), name: item.description })}
                onClick={() => onDelete(item)}
                tone="danger"
              >
                <Trash2 size={15} aria-hidden="true" />
              </IconButton>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
