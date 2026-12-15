import type { TranslationKey } from "@/lib/i18n";

/** Rolling periods offered by the Net Worth and Crypto range pills. */
export type RollingRange = "7d" | "30d" | "90d" | "1y" | "5y";

const SHORT: Record<RollingRange, TranslationKey> = {
  "7d": "range.7d",
  "30d": "range.30d",
  "90d": "range.90d",
  "1y": "range.1y",
  "5y": "range.5y",
};

const FULL: Record<RollingRange, TranslationKey> = {
  "7d": "range.7d.full",
  "30d": "range.30d.full",
  "90d": "range.90d.full",
  "1y": "range.1y.full",
  "5y": "range.5y.full",
};

/** Pill option for a rolling range: a translated short label ("30 дн") and
 * its spoken form ("30 дней") instead of the English-only "30D". */
export function rollingRangeOption<T extends RollingRange>(value: T, t: (key: TranslationKey) => string) {
  return { value, label: t(SHORT[value]), ariaLabel: t(FULL[value]) };
}

export function rollingRangeLabel(value: RollingRange, t: (key: TranslationKey) => string): string {
  return t(SHORT[value]);
}
