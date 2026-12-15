import { describe, expect, it } from "vitest";
import { categoryColor, tintBackground } from "@/lib/categoryColor";

describe("categoryColor", () => {
  it("maps preset palette colours to theme tokens, case-insensitively", () => {
    expect(categoryColor("#2a78d6")).toBe("var(--series-1)");
    expect(categoryColor("#E34948")).toBe("var(--series-8)");
  });

  it("keeps custom colours and falls back when unset", () => {
    expect(categoryColor("#123456")).toBe("#123456");
    expect(categoryColor(null)).toBe("var(--text-muted)");
    expect(categoryColor(undefined, "var(--series-other)")).toBe("var(--series-other)");
  });
});

describe("tintBackground", () => {
  it("mixes any CSS colour with transparency", () => {
    expect(tintBackground("var(--series-1)")).toBe("color-mix(in srgb, var(--series-1) 15%, transparent)");
    expect(tintBackground("#123456", 10)).toBe("color-mix(in srgb, #123456 10%, transparent)");
  });
});
