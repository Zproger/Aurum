import { describe, expect, it } from "vitest";
import { ROI_EXAMPLE, roiFigures } from "@/lib/roi";

describe("roiFigures", () => {
  it("computes annual return and payback", () => {
    const figures = roiFigures(ROI_EXAMPLE.investment, ROI_EXAMPLE.monthlyIncome);
    expect(figures.annualRoiPercent).toBeCloseTo(24);
    expect(figures.paybackYears).toBeCloseTo(4.1667, 3);
  });

  it("has no payback without positive income", () => {
    expect(roiFigures(1000, 0)).toEqual({ annualRoiPercent: 0, paybackYears: null });
    expect(roiFigures(1000, -10).paybackYears).toBeNull();
  });

  it("needs a positive investment", () => {
    expect(roiFigures(0, 100)).toEqual({ annualRoiPercent: null, paybackYears: null });
  });
});
