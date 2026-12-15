import { describe, expect, it } from "vitest";
import { defaultReportCategoryId } from "@/lib/reportDefaults";
import type { Category, CategoryRankingItem } from "@/types";

const category = (id: number, kind: "income" | "expense") => ({ id, kind, name: `c${id}` }) as unknown as Category;
const ranked = (category_id: number, amount: string | null, transaction_count = 1) =>
  ({ category_id, amount, transaction_count, name: "", color: "", icon: null, percent: 0, children: [] }) as CategoryRankingItem;

describe("defaultReportCategoryId", () => {
  const categories = [category(1, "income"), category(2, "expense"), category(3, "expense")];

  it("opens on the top expense of the period", () => {
    expect(defaultReportCategoryId(categories, [ranked(3, "500"), ranked(2, "10")])).toBe(3);
  });

  it("skips empty or unconverted entries", () => {
    expect(defaultReportCategoryId(categories, [ranked(3, null), ranked(2, "0", 0), ranked(2, "40")])).toBe(2);
  });

  it("falls back to the first expense category", () => {
    expect(defaultReportCategoryId(categories, [])).toBe(2);
    expect(defaultReportCategoryId(categories, undefined)).toBe(2);
    expect(defaultReportCategoryId([], undefined)).toBeNull();
  });
});
