import { describe, expect, it } from "vitest";
import { amountTone } from "@/lib/amountTone";

describe("amountTone", () => {
  it("is neutral for zero, near-zero and missing values", () => {
    expect(amountTone(0)).toBe("default");
    expect(amountTone("0.00")).toBe("default");
    expect(amountTone(0.4)).toBe("default");
    expect(amountTone(-0.4)).toBe("default");
    expect(amountTone(null)).toBe("default");
    expect(amountTone(undefined)).toBe("default");
    expect(amountTone("abc")).toBe("default");
  });

  it("signs non-zero values", () => {
    expect(amountTone(5)).toBe("success");
    expect(amountTone("-5")).toBe("danger");
  });

  it("lets a figure choose its tone per sign", () => {
    expect(amountTone(100, { positive: "danger" })).toBe("danger");
    expect(amountTone(0, { positive: "danger" })).toBe("default");
  });

  it("respects the displayed precision", () => {
    expect(amountTone(0.004, { fractionDigits: 2 })).toBe("default");
    expect(amountTone(0.01, { fractionDigits: 2 })).toBe("success");
  });
});
