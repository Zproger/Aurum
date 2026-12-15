import type { Category, CategoryRankingItem } from "@/types";

/** Category the Reports page opens on: the biggest expense of the period
 * (the ranking comes sorted by amount), so the chart shows something
 * meaningful instead of whichever category happens to be first — often one
 * with nothing spent. Falls back to the first expense category when the
 * period has no spending or the ranking is unavailable. */
export function defaultReportCategoryId(categories: Category[], ranking: CategoryRankingItem[] | undefined): number | null {
  const top = ranking?.find((item) => item.transaction_count > 0 && item.amount !== null && Number(item.amount) > 0);
  if (top) return top.category_id;
  const firstExpense = categories.find((category) => category.kind === "expense");
  return (firstExpense ?? categories[0])?.id ?? null;
}
