import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useDailyIncome } from "@/hooks/useDashboard";
import { formatCurrency, formatTransactionDate } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";

interface IncomeDailyChartCardProps {
  year: number;
  month: number;
}

interface ChartPoint {
  day: number;
  income: number;
}

function dayIso(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function ChartTooltip({
  active,
  payload,
  year,
  month,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
  year: number;
  month: number;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-surface-1 px-3 py-2 text-sm shadow-md">
      <p className="text-text-muted">{formatTransactionDate(dayIso(year, month, point.day))}</p>
      <p className="font-medium text-success">{formatCurrency(point.income)}</p>
    </div>
  );
}

/** Daily income for the selected month — answers "which days did money come
 * in, and how much" without scanning the transaction list. Every day is
 * plotted (including zero days) so the line stays continuous. */
export function IncomeDailyChartCard({ year, month }: IncomeDailyChartCardProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useDailyIncome(year, month);
  const chartData: ChartPoint[] =
    data?.points.map((point) => ({ day: point.day, income: Number(point.income) })) ?? [];
  const lastDay = chartData.length > 0 ? chartData[chartData.length - 1].day : 31;
  const ticks = Array.from(new Set([1, 5, 10, 15, 20, 25, lastDay]));
  const hasIncome = Number(data?.total_income ?? 0) > 0;

  return (
    <Card>
      <CardHeader className="items-start">
        <div>
          <CardTitle>{t("transactions.dailyIncomeTitle")}</CardTitle>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums text-success sm:text-[28px]">
            {isLoading ? "…" : isError || !data ? "—" : formatCurrency(data.total_income)}
          </p>
          <p className="mt-1 text-xs text-text-muted">{t("transactions.dailyIncomeCaption")}</p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-56 w-full sm:h-64">
          {isLoading ? (
            <div className="flex h-full items-center justify-center text-sm text-text-muted">
              {t("common.loading")}
            </div>
          ) : isError || !data ? (
            <div className="flex h-full items-center justify-center px-4 text-center text-sm text-danger">
              {t("transactions.dailyIncomeError")}
            </div>
          ) : !hasIncome ? (
            <div className="flex h-full items-center justify-center text-sm text-text-muted">
              {t("transactions.dailyIncomeEmpty")}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
                <XAxis
                  dataKey="day"
                  type="number"
                  domain={[1, lastDay]}
                  ticks={ticks}
                  tickFormatter={(day: number) => formatTransactionDate(dayIso(year, month, day))}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                  interval="preserveStartEnd"
                />
                <YAxis hide domain={[0, "auto"]} />
                <Tooltip
                  content={<ChartTooltip year={year} month={month} />}
                  cursor={{ stroke: "var(--gridline)", strokeWidth: 1 }}
                />
                <Line
                  type="monotone"
                  dataKey="income"
                  stroke="var(--success)"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
