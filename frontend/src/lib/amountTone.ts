export type AmountTone = "default" | "success" | "danger";

/** Colour role for a money figure. Zero (and anything that rounds to zero
 * at the shown precision) or an unavailable value is neutral: painting
 * "0 ₸" green or red suggests a gain or a loss that is not there.
 * `positive` / `negative` let a figure that is "good" when it grows (income)
 * or "bad" (spending) choose its own tone for non-zero values. */
export function amountTone(
  value: number | string | null | undefined,
  { positive = "success", negative = "danger", fractionDigits = 0 }: { positive?: AmountTone; negative?: AmountTone; fractionDigits?: number } = {}
): AmountTone {
  if (value === null || value === undefined || value === "") return "default";
  const number = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(number)) return "default";
  const scale = 10 ** fractionDigits;
  const rounded = Math.round(Math.abs(number) * scale) / scale;
  if (rounded === 0) return "default";
  return number > 0 ? positive : negative;
}

export const AMOUNT_TONE_CLASS: Record<AmountTone, string> = {
  default: "text-text-primary",
  success: "text-success",
  danger: "text-danger",
};
