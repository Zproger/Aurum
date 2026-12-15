import { cn } from "@/lib/utils";

interface PillOption<T extends string> {
  value: T;
  label: string;
  /** Spoken name when `label` is an abbreviation ("1Y" → "1 year"). */
  ariaLabel?: string;
}

interface PillSelectorProps<T extends string> {
  options: Array<PillOption<T>>;
  value: T;
  onChange: (value: T) => void;
  /** Names the group for screen readers ("Period", "Language"). */
  ariaLabel?: string;
}

export function PillSelector<T extends string>({ options, value, onChange, ariaLabel }: PillSelectorProps<T>) {
  return (
    <div role="group" aria-label={ariaLabel} className="inline-flex gap-1 rounded-lg border border-border bg-surface-1 p-1">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            aria-label={option.ariaLabel}
            className={cn(
              // min-h-9 + the group's 4px padding gives a ≥44px touch row on phones.
              "min-h-9 min-w-9 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
              active ? "bg-surface-2 text-text-primary" : "text-text-muted hover:text-text-primary"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
