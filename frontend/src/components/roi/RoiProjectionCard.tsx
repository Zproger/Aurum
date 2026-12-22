import { useState } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PillSelector } from "@/components/layout/PillSelector";
import { formatCurrency } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import {
  compoundRoiGrowth,
  compoundRoiValue,
  simpleRoiValue,
  weightedAverageRate,
  type RoiDeposit,
} from "@/lib/roi";

type ProjectionMode = "months" | "years";

const CHART_MAX_YEARS = 30;
const CHART_MAX_MONTHS = 12;
const YEAR_TICKS = [0, 5, 10, 15, 20, 25, 30];
const MONTH_TICKS = [0, 3, 6, 9, 12];
const TABLE_YEARS = [1, 5, 10, 20, 30];

/** Same categorical palette as the rest of the app — never generated hues. */
const SERIES_COLORS = [
  "var(--series-1)",
  "var(--series-2)",
  "var(--series-3)",
  "var(--series-4)",
  "var(--series-5)",
  "var(--series-6)",
  "var(--series-7)",
  "var(--series-8)",
];

/** A chart with a hundred overlapping curves is unreadable; keep the same
 * 8-slot cap the other categorical charts use and tell the user when some
 * accounts are omitted. */
const MAX_CHART_SERIES = 8;

interface ChartSeries {
  key: string;
  label: string;
  color: string;
}

interface ChartPoint {
  period: number;
  [key: string]: number;
}

function ChartTooltip({
  active,
  payload,
  series,
  formatPeriod,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
  series: ChartSeries[];
  formatPeriod: (period: number) => string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-border bg-surface-1 px-3 py-2 text-sm shadow-md">
      <p className="text-text-muted">{formatPeriod(point.period)}</p>
      {series.map((item) => (
        <p key={item.key} className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
          <span className="min-w-0 flex-1 truncate text-text-secondary">{item.label}</span>
          <span className="shrink-0 font-medium tabular-nums text-text-primary">
            {formatCurrency(point[item.key])}
          </span>
        </p>
      ))}
    </div>
  );
}

interface RoiProjectionCardProps {
  deposits: RoiDeposit[];
}

/** Everything here is derived only from the deposits typed into
 * RoiCalculatorCard (account names, amounts and annual rates) — no data
 * from Asset/AssetValuation or anywhere else in the app. The chart draws one
 * growth curve per account, each compounding at its own monthly rate
 * (annual rate / 12), so accounts with different rates are comparable at a
 * glance. The table below keeps the aggregate comparison:
 *   compound(months) = Σ amount_i × (1 + rate_i/12)^months — interest is
 *     capitalized monthly and left on deposit (no withdrawals).
 *   simple(months) = Σ amount_i × (1 + rate_i × months/12) — interest is
 *     withdrawn instead of reinvested.
 * The gap between the two totals *is* what capitalizing the interest is worth. */
export function RoiProjectionCard({ deposits }: RoiProjectionCardProps) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<ProjectionMode>("years");
  const averageRate = weightedAverageRate(deposits);

  const maxPeriod = mode === "months" ? CHART_MAX_MONTHS : CHART_MAX_YEARS;
  const ticks = mode === "months" ? MONTH_TICKS : YEAR_TICKS;

  const chartDeposits = deposits.slice(0, MAX_CHART_SERIES);
  const hiddenSeriesCount = deposits.length - chartDeposits.length;
  const series: ChartSeries[] = chartDeposits.map((deposit, index) => ({
    key: `deposit-${index}`,
    label:
      deposit.name || t("roi.calculator.accountFallback", { number: index + 1 }),
    color: SERIES_COLORS[index % SERIES_COLORS.length],
  }));

  const chartData: ChartPoint[] = Array.from({ length: maxPeriod + 1 }, (_, period) => {
    const months = mode === "months" ? period : period * 12;
    const point: ChartPoint = { period };
    chartDeposits.forEach((deposit, index) => {
      point[series[index].key] = compoundRoiGrowth(deposit, months);
    });
    return point;
  });

  function formatPeriod(period: number): string {
    if (period === 0) return t("roi.calculator.nowLabel");
    if (mode === "months") return t("roi.calculator.monthN", { months: period });
    return period === 1 ? t("roi.calculator.yearOne") : t("roi.calculator.yearN", { years: period });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("roi.calculator.projectionTitle")}</CardTitle>
        <PillSelector
          options={[
            { value: "months", label: t("roi.calculator.periodMonths") },
            { value: "years", label: t("roi.calculator.periodYears") },
          ]}
          value={mode}
          onChange={setMode}
        />
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-1">
          <p className="text-xs text-text-muted">
            {averageRate === null
              ? t("roi.calculator.projectionHint")
              : t("roi.calculator.projectionHintRate", { percent: averageRate.toFixed(1) })}
          </p>
          {hiddenSeriesCount > 0 && (
            <p className="text-xs text-text-muted">
              {t("roi.calculator.chartSeriesLimit", {
                shown: MAX_CHART_SERIES,
                total: deposits.length,
              })}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {series.map((item) => (
            <span key={item.key} className="flex min-w-0 items-center gap-1.5 text-xs text-text-muted">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="max-w-[12rem] truncate">{item.label}</span>
            </span>
          ))}
        </div>

        <div className="h-56 w-full sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
              <XAxis
                dataKey="period"
                type="number"
                domain={[0, maxPeriod]}
                ticks={ticks}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              />
              <Tooltip
                content={<ChartTooltip series={series} formatPeriod={formatPeriod} />}
                cursor={{ stroke: "var(--gridline)", strokeWidth: 1 }}
              />
              {series.map((item) => (
                <Line
                  key={item.key}
                  type="monotone"
                  dataKey={item.key}
                  stroke={item.color}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
            {t("roi.calculator.tableTitle")}
          </p>
          <ul className="mt-2 divide-y divide-gridline">
            <li className="flex items-center gap-3 py-2 text-xs font-medium text-text-muted">
              <span className="flex-1" />
              <span className="w-24 shrink-0 text-right sm:w-28">{t("roi.calculator.colCompound")}</span>
              <span className="hidden w-28 shrink-0 text-right sm:block">
                {t("roi.calculator.colSimple")}
              </span>
              <span className="w-24 shrink-0 text-right">{t("roi.calculator.colDifference")}</span>
            </li>
            {TABLE_YEARS.map((year) => {
              const months = year * 12;
              const compound = compoundRoiValue(deposits, months);
              const simple = simpleRoiValue(deposits, months);
              // Rounded to the cent before comparing sign — compound and simple
              // can differ by less than a cent at tiny rates, and Math.pow's
              // floating-point error can leave a sub-cent residue. `|| 0` also
              // normalizes -0 (which is >= 0 but still formats as "-$0") to a
              // plain positive 0.
              const difference = Math.round((compound - simple) * 100) / 100 || 0;
              return (
                <li key={year} className="flex items-center gap-3 py-2.5">
                  <span className="flex-1 text-sm text-text-secondary">
                    {year === 1 ? t("roi.calculator.yearOne") : t("roi.calculator.yearN", { years: year })}
                  </span>
                  <span className="w-24 shrink-0 text-right text-sm font-medium tabular-nums text-text-primary sm:w-28">
                    {formatCurrency(compound)}
                  </span>
                  <span className="hidden w-28 shrink-0 text-right text-sm tabular-nums text-text-muted sm:block">
                    {formatCurrency(simple)}
                  </span>
                  <span
                    className="w-24 shrink-0 text-right text-sm tabular-nums"
                    style={{ color: difference >= 0 ? "var(--success)" : "var(--danger)" }}
                  >
                    {difference >= 0 ? "+" : ""}
                    {formatCurrency(difference)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
