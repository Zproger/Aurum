import { describe, expect, it } from "vitest";
import { THEMES } from "@/lib/theme";
import { themeTokens } from "@/lib/themeTokens.testutil";

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const SURFACES = ["--surface-0", "--surface-1", "--surface-2"];
// Body text and amounts (success/danger/warning are used as text colours).
const TEXT = ["--text-primary", "--text-secondary", "--text-muted", "--success", "--danger", "--warning"];

describe.each(THEMES)("%s theme contrast (WCAG AA 4.5:1)", (theme) => {
  const tokens = themeTokens(theme);

  it.each(TEXT)("%s is readable on every surface", (text) => {
    for (const surface of SURFACES) {
      expect(contrast(tokens[text], tokens[surface]), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps selected pills and danger buttons readable", () => {
    expect(contrast(tokens["--on-selected"], tokens["--selected"])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tokens["--on-danger-fill"], tokens["--danger-fill"])).toBeGreaterThanOrEqual(4.5);
  });

  it("shows the focus ring against the page (3:1)", () => {
    expect(contrast(tokens["--focus"], tokens["--surface-0"])).toBeGreaterThanOrEqual(3);
    expect(contrast(tokens["--focus"], tokens["--surface-1"])).toBeGreaterThanOrEqual(3);
  });
});
