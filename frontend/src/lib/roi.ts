export interface RoiFigures {
  annualRoiPercent: number | null;
  paybackYears: number | null;
}

/** Annual return and payback period for an investment amount and an
 * expected monthly income (the ROI page's scratchpad formula). */
export function roiFigures(investment: number, monthlyIncome: number): RoiFigures {
  if (!(investment > 0) || !Number.isFinite(monthlyIncome)) return { annualRoiPercent: null, paybackYears: null };
  const annualIncome = monthlyIncome * 12;
  const annualRoiPercent = (annualIncome / investment) * 100;
  return { annualRoiPercent, paybackYears: annualIncome > 0 ? investment / annualIncome : null };
}

/** The worked example shown before anything is entered. */
export const ROI_EXAMPLE = { investment: 1_000_000, monthlyIncome: 20_000 } as const;
