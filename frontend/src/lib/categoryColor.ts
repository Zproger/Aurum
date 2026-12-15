/** Category colours are stored as hex (the API keeps a 7-char colour), but
 * the preset palette is the light theme's --series-* values. Rendering the
 * stored hex directly froze those categories in their light-theme tones on
 * dark surfaces; mapping presets back to their token lets them follow the
 * theme, while custom colours picked by the user stay as chosen. */
const PRESET_TOKENS: Record<string, string> = {
  "#2a78d6": "var(--series-1)",
  "#eb6834": "var(--series-2)",
  "#1baf7a": "var(--series-3)",
  "#eda100": "var(--series-4)",
  "#e87ba4": "var(--series-5)",
  "#008300": "var(--series-6)",
  "#4a3aa7": "var(--series-7)",
  "#e34948": "var(--series-8)",
  "#898781": "var(--series-other)",
};

export const CATEGORY_PRESET_COLORS = Object.keys(PRESET_TOKENS);

/** CSS colour for a stored category colour; muted text colour when unset. */
export function categoryColor(stored: string | null | undefined, fallback = "var(--text-muted)"): string {
  if (!stored) return fallback;
  return PRESET_TOKENS[stored.toLowerCase()] ?? stored;
}

/** Soft background behind a category icon. color-mix works for both hex
 * and var(--token) colours, unlike appending a hex alpha suffix. */
export function tintBackground(color: string, percent = 15): string {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`;
}
