import { useQuery } from "@tanstack/react-query";
import { fetchDailyIncome, fetchDashboardSummary } from "@/api/dashboard";

export function useDashboardSummary(year: number, month: number) {
  return useQuery({
    queryKey: ["dashboard-summary", year, month],
    queryFn: () => fetchDashboardSummary(year, month),
  });
}

export function useDailyIncome(year: number, month: number) {
  return useQuery({
    queryKey: ["daily-income", year, month],
    queryFn: () => fetchDailyIncome(year, month),
  });
}
