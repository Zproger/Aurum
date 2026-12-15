import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Vitest runs from frontend/ (jsdom gives import.meta.url an http: scheme).
const css = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("danger button contrast", () => {
  it("keeps white text on every --danger-fill at WCAG AA (4.5:1)", () => {
    const fills = [...css.matchAll(/--danger-fill:\s*(#[0-9a-f]{6})/gi)].map((match) => match[1]);
    // light, dark (media query) and dark (explicit theme) blocks
    expect(fills).toHaveLength(3);
    for (const fill of fills) expect(contrast(fill, "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });
});
