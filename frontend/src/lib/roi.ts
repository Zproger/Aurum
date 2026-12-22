/** Input rows while editing — strings straight from the controlled inputs. */
export interface RoiDepositRow {
  id: number;
  /** Free-form account label shown in the calculator and chart legend. */
  name: string;
  amount: string;
  /** Annual interest rate in percent, e.g. "12.5" = 12.5% per year. */
  rate: string;
}

/** Validated deposit used by the calculations and the projection chart. */
export interface RoiDeposit {
  /** Trimmed account label; may be empty — callers fall back to "Account N". */
  name: string;
  amount: number;
  /** Annual interest rate in percent. */
  rate: number;
}

/** Keeps only rows with a positive amount and a non-negative rate entered;
 * a half-filled row (e.g. an empty new deposit) is simply ignored instead
 * of treating its blank fields as zero and skewing the totals. */
export function parseRoiDeposits(rows: RoiDepositRow[]): RoiDeposit[] {
  const deposits: RoiDeposit[] = [];
  for (const row of rows) {
    if (row.amount.trim() === "" || row.rate.trim() === "") continue;
    const amount = Number(row.amount);
    const rate = Number(row.rate);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    if (!Number.isFinite(rate) || rate < 0) continue;
    deposits.push({ name: row.name.trim(), amount, rate });
  }
  return deposits;
}

export function totalRoiPrincipal(deposits: RoiDeposit[]): number {
  return deposits.reduce((sum, deposit) => sum + deposit.amount, 0);
}

/** Average annual rate weighted by deposit amount — a large deposit at 5%
 * and a tiny one at 20% must not average to a meaningless in-between rate. */
export function weightedAverageRate(deposits: RoiDeposit[]): number | null {
  const principal = totalRoiPrincipal(deposits);
  if (principal <= 0) return null;
  return deposits.reduce((sum, deposit) => sum + deposit.amount * deposit.rate, 0) / principal;
}

/** One account's value after `months` with monthly capitalization and no
 * withdrawals. Kept separate so the projection chart can draw one curve per
 * account instead of only the combined total. */
export function compoundRoiGrowth(deposit: RoiDeposit, months: number): number {
  return deposit.amount * Math.pow(1 + deposit.rate / 100 / 12, months);
}

/** Same deposit with interest withdrawn instead of reinvested — plain
 * simple interest over the same period. */
export function simpleRoiGrowth(deposit: RoiDeposit, months: number): number {
  return deposit.amount * (1 + (deposit.rate / 100) * (months / 12));
}

/** Combined value after `months` with monthly capitalization — every
 * deposit compounds at its own annual rate, then the deposits sum. */
export function compoundRoiValue(deposits: RoiDeposit[], months: number): number {
  return deposits.reduce((sum, deposit) => sum + compoundRoiGrowth(deposit, months), 0);
}

/** Combined value with interest withdrawn instead of reinvested. */
export function simpleRoiValue(deposits: RoiDeposit[], months: number): number {
  return deposits.reduce((sum, deposit) => sum + simpleRoiGrowth(deposit, months), 0);
}
