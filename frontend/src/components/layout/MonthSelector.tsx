import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
function centerInRow(row: HTMLElement, active: HTMLElement, behavior: ScrollBehavior = "smooth") {
  const left = active.offsetLeft - (row.clientWidth - active.clientWidth) / 2;
  if (typeof row.scrollTo === "function") {
    row.scrollTo({ left: Math.max(0, left), behavior });
  } else {
    row.scrollLeft = Math.max(0, left);
  }
}

/** Which layout fits the space this selector actually gets (not the window
 * width: a header can leave it 470px on a 1024px screen). `null` until it
 * has been measured — then the CSS breakpoint decides, which is also the
 * behaviour where ResizeObserver does not exist (tests, very old WebViews). */
export function chooseMonthLayout(available: number | null, pillsWidth: number | null): "compact" | "pills" | null {
  if (available === null || pillsWidth === null) return null;
  return available + 1 < pillsWidth ? "compact" : "pills";
}

export function MonthSelector({ month, onChange }: MonthSelectorProps) {
  const { t, language } = useTranslation();
  const monthLabels = getMonthLabels(language);
  const outerRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);
  const [available, setAvailable] = useState<number | null>(null);
  // Natural width of all twelve pills, measured while they are on screen.
  // Reset when the language changes, since month labels change width.
  const [pillsWidth, setPillsWidth] = useState<number | null>(null);
  useEffect(() => setPillsWidth(null), [language]);
  const layout = chooseMonthLayout(available, pillsWidth);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    if (!outer || typeof ResizeObserver === "undefined") return;
    // Measure right away too: the observer's first report waits for a frame.
    if (outer.clientWidth > 0) setAvailable(outer.clientWidth);
    const observer = new ResizeObserver(() => {
      setAvailable(outer.clientWidth);
      const row = rowRef.current;
      // A hidden row (display:none below sm) measures 0 — not a real width.
      if (row && row.scrollWidth > 0) {
        setPillsWidth((known) => known ?? row.scrollWidth);
        if (activeRef.current) centerInRow(row, activeRef.current, "auto");
      }
    });
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);

  // Measure the pills once they are laid out (first render, language change).
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (pillsWidth === null && row && row.scrollWidth > 0) setPillsWidth(row.scrollWidth);
  }, [pillsWidth, layout]);

  // The row hides its scrollbar, so a month past the visible edge (Oct–Dec on
  // a narrow dashboard header) would otherwise be selected but invisible.
  // Runs after layout, and again whenever the row is (re)shown.
  useLayoutEffect(() => {
    if (rowRef.current && activeRef.current) centerInRow(rowRef.current, activeRef.current);
  }, [month, layout]);

  return (
    <div ref={outerRef} className="w-full min-w-0">
      {/* Narrow screens: one month with prev/next arrows — twelve pills do
       * not fit in 375px and only Jan/Feb would be visible. */}
      {layout !== "pills" && (
      <div role="group" aria-label={t("month.selector")} className={cn("flex items-center gap-1", layout === null && "sm:hidden")}>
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
      )}

      {layout !== "compact" && (
      <div
        ref={rowRef}
        role="group"
        aria-label={t("month.selector")}
        className={cn(
          "relative gap-2 overflow-x-auto p-0.5 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          layout === "pills" ? "flex" : "hidden sm:flex"
        )}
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
      )}
    </div>
  );
}
