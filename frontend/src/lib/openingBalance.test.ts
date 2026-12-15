import { describe, expect, it } from "vitest";
import { canBeOpeningBalance, isOpeningBalance, purposeForSubmit } from "@/lib/openingBalance";

describe("opening balance purpose", () => {
  it("marks income and expense rows, never transfers", () => {
    expect(purposeForSubmit({ openingBalance: true, type: "income" })).toBe("opening_balance");
    expect(purposeForSubmit({ openingBalance: true, type: "expense", previous: "ordinary" })).toBe("opening_balance");
    expect(purposeForSubmit({ openingBalance: true, type: "transfer" })).toBe("ordinary");
    expect(canBeOpeningBalance("transfer")).toBe(false);
  });

  it("turns an unmarked opening balance back into an ordinary row", () => {
    expect(purposeForSubmit({ openingBalance: false, type: "income", previous: "opening_balance" })).toBe("ordinary");
  });

  it("leaves other purposes untouched on edit", () => {
    expect(purposeForSubmit({ openingBalance: false, type: "income", previous: "dividend" })).toBeUndefined();
  });

  it("recognizes opening-balance rows", () => {
    expect(isOpeningBalance({ purpose: "opening_balance" })).toBe(true);
    expect(isOpeningBalance({ purpose: "ordinary" })).toBe(false);
  });
});
