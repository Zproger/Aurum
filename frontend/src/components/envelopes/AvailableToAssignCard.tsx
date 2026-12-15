import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { AMOUNT_TONE_CLASS, amountTone } from "@/lib/amountTone";
import type { EnvelopeMonth } from "@/types";

interface AvailableToAssignCardProps {
  month: EnvelopeMonth;
}

export function AvailableToAssignCard({ month }: AvailableToAssignCardProps) {
  const { t } = useTranslation();
  // Allocations and converted ledger income share the month's reporting currency.
  const currency = month.reporting_currency;
  const isNegative = month.available_to_assign.trim().startsWith("-");
  // Shown only in the month it lands in (usually the first tracked month).
  const hasStarting = Number(month.starting_balance) !== 0;

  return (
    <Card className={isNegative ? "border-danger/50" : undefined}>
      <CardHeader>
        <CardTitle>{t("envelope.available.title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className={`text-3xl font-semibold tabular-nums ${AMOUNT_TONE_CLASS[amountTone(month.available_to_assign)]}`}>
          {formatCurrency(month.available_to_assign, currency)}
        </p>
        <dl className={`mt-4 grid grid-cols-2 gap-3 text-sm ${hasStarting ? "sm:grid-cols-3" : ""}`}>
          {hasStarting && (
            <div className="col-span-2 rounded-lg bg-surface-2 p-3 sm:col-span-1">
              <dt className="text-xs text-text-muted">{t("envelope.available.starting")}</dt>
              <dd className="mt-1 font-medium tabular-nums text-text-primary">{formatCurrency(month.starting_balance, currency)}</dd>
              <dd className="mt-1 text-caption text-text-muted">{t("envelope.available.startingHint")}</dd>
            </div>
          )}
          <div className="rounded-lg bg-surface-2 p-3">
            <dt className="text-xs text-text-muted">{t("envelope.available.income")}</dt>
            <dd className="mt-1 font-medium tabular-nums text-text-primary">{formatCurrency(month.income, currency)}</dd>
          </div>
          <div className="rounded-lg bg-surface-2 p-3">
            <dt className="text-xs text-text-muted">{t("envelope.available.assigned")}</dt>
            <dd className="mt-1 font-medium tabular-nums text-text-primary">{formatCurrency(month.assigned, currency)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-text-muted">{t("envelope.available.cumulativeHint")}</p>
      </CardContent>
    </Card>
  );
}
