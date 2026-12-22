import { api } from "@/api/client";
import type { DailyIncomeResponse, DashboardSummary } from "@/types";

export function fetchDashboardSummary(year: number, month: number) {
  return api.get<DashboardSummary>(`/dashboard/summary?year=${year}&month=${month}`);
}

export function fetchDailyIncome(year: number, month: number) {
  return api.get<DailyIncomeResponse>(`/dashboard/income-daily?year=${year}&month=${month}`);
}
