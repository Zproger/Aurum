import { type KeyboardEvent, useRef } from "react";
import { cn } from "@/lib/utils";

export interface TabItem<T extends string> {
  value: T;
  label: string;
  /** Element id of the tab button (aria-labelledby target for its panel). */
  id?: string;
  /** Element id of the panel this tab shows. */
  controls?: string;
}

interface TabsProps<T extends string> {
  items: Array<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
  /** Accessible name of the tab list. */
  label: string;
  /** "segmented": pills inside a bordered track; "solid": filled primary /
   * secondary buttons (mobile view switchers). */
  appearance?: "segmented" | "solid";
  className?: string;
}

const APPEARANCE = {
  segmented: {
    list: "grid gap-1 rounded-lg border border-border bg-surface-1 p-1",
    tab: "min-h-11 rounded-md px-4 text-sm font-medium transition-colors",
    active: "bg-surface-2 text-text-primary",
    idle: "text-text-muted hover:text-text-primary",
  },
  solid: {
    list: "grid gap-2",
    tab: "min-h-11 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
    active: "bg-text-primary text-surface-1 hover:opacity-90",
    idle: "bg-surface-2 text-text-primary hover:bg-surface-2/70",
  },
} as const;

/** WAI-ARIA tabs with automatic activation: one tab stop for the whole list,
 * ←/→ (and Home/End) move to and select the neighbouring tab. */
export function Tabs<T extends string>({ items, value, onChange, label, appearance = "segmented", className }: TabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const styles = APPEARANCE[appearance];

  function select(index: number) {
    const item = items[(index + items.length) % items.length];
    onChange(item.value);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[items.indexOf(item)]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = items.findIndex((item) => item.value === value);
    const next = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: items.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn(styles.list, className)}
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            id={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={item.controls}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.value)}
            className={cn(
              styles.tab,
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
              active ? styles.active : styles.idle
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
