import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getMonthLabels, getMonthName } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface MonthSelectorProps {
  month: number; // 1-12
  onChange: (month: number) => void;
}

/** Scrolls the horizontal pill row so `active` sits in its middle. Works on
 * the row's own scrollLeft instead of element.scrollIntoView, which would
 * also scroll the page vertically to the selector. */
function centerInRow(row: HTMLElement, active: HTMLElement) {
  const left = active.offsetLeft - (row.clientWidth - active.clientWidth) / 2;
  if (typeof row.scrollTo === "function") {
    row.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  } else {
    row.scrollLeft = Math.max(0, left);
  }
}

export function MonthSelector({ month, onChange }: MonthSelectorProps) {
  const { t, language } = useTranslation();
  const monthLabels = getMonthLabels(language);
  const rowRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  // The row hides its scrollbar, so a month past the visible edge (Oct–Dec on
  // a narrow dashboard header) would otherwise be selected but invisible.
  useEffect(() => {
    if (rowRef.current && activeRef.current) centerInRow(rowRef.current, activeRef.current);
  }, [month]);

  return (
    <>
      {/* Narrow screens: one month with prev/next arrows — twelve pills do
       * not fit in 375px and only Jan/Feb would be visible. */}
      <div role="group" aria-label={t("month.selector")} className="flex items-center gap-1 sm:hidden">
        <button
          type="button"
          onClick={() => onChange(month - 1)}
          disabled={month <= 1}
          aria-label={t("month.previous")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface-1 text-text-secondary transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-40"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <span aria-live="polite" className="min-w-0 flex-1 truncate text-center text-sm font-semibold text-text-primary">
          {getMonthName(month, language)}
        </span>
        <button
          type="button"
          onClick={() => onChange(month + 1)}
          disabled={month >= 12}
          aria-label={t("month.next")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface-1 text-text-secondary transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-40"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div
        ref={rowRef}
        role="group"
        aria-label={t("month.selector")}
        className="relative hidden gap-2 overflow-x-auto p-0.5 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:flex [&::-webkit-scrollbar]:hidden"
      >
        {monthLabels.map((label, index) => {
          const value = index + 1;
          const active = value === month;
          return (
            <button
              key={label}
              ref={active ? activeRef : undefined}
              type="button"
              onClick={() => onChange(value)}
              aria-pressed={active}
              aria-label={getMonthName(value, language)}
              className={cn(
                "min-h-11 shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                active
                  ? "border-selected bg-selected text-on-selected"
                  : "border-border bg-surface-1 text-text-secondary hover:bg-surface-2"
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
    </>
  );
}
