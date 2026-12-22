import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { formatCurrency } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { RoiDepositRow } from "@/lib/roi";

interface RoiCalculatorCardProps {
  deposits: RoiDepositRow[];
  onDepositChange: (id: number, field: "name" | "amount" | "rate", value: string) => void;
  onAddDeposit: () => void;
  onRemoveDeposit: (id: number) => void;
  totalAmount: number;
  weightedRate: number | null;
}

/** Multiple deposits, each with its own account name, amount and annual
 * interest rate. The name is a free-form label — the calculator isn't tied
 * to an Asset — and the projection chart uses it to label one growth curve
 * per account. */
export function RoiCalculatorCard({
  deposits,
  onDepositChange,
  onAddDeposit,
  onRemoveDeposit,
  totalAmount,
  weightedRate,
}: RoiCalculatorCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("roi.calculator.title")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="hidden grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_2.25rem] gap-2 px-0.5 text-xs font-medium text-text-secondary sm:grid">
            <span>{t("roi.calculator.accountLabel")}</span>
            <span>{t("roi.calculator.investmentLabel")}</span>
            <span>{t("roi.calculator.rateLabel")}</span>
            <span aria-hidden />
          </div>
          {deposits.map((deposit, index) => (
            <div
              key={deposit.id}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2.25rem] items-center gap-2 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_2.25rem]"
            >
              <Input
                type="text"
                maxLength={150}
                aria-label={t("roi.calculator.accountLabel")}
                placeholder={index === 0 ? t("roi.calculator.accountPlaceholder") : ""}
                value={deposit.name}
                onChange={(event) => onDepositChange(deposit.id, "name", event.target.value)}
                className="col-span-3 sm:col-span-1"
              />
              <Input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                aria-label={t("roi.calculator.investmentLabel")}
                placeholder={index === 0 ? "100000" : "0"}
                value={deposit.amount}
                onChange={(event) => onDepositChange(deposit.id, "amount", event.target.value)}
              />
              <Input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0"
                aria-label={t("roi.calculator.rateLabel")}
                placeholder={index === 0 ? "12" : "0"}
                value={deposit.rate}
                onChange={(event) => onDepositChange(deposit.id, "rate", event.target.value)}
              />
              <button
                type="button"
                onClick={() => onRemoveDeposit(deposit.id)}
                disabled={deposits.length === 1}
                aria-label={t("roi.calculator.removeDeposit")}
                title={t("roi.calculator.removeDeposit")}
                className="col-start-3 row-start-2 flex h-9 w-9 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-2 hover:text-danger disabled:cursor-not-allowed disabled:opacity-30 sm:col-start-4 sm:row-start-1"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={onAddDeposit} className="h-8 px-3 text-xs">
            <Plus size={14} />
            {t("roi.calculator.addDeposit")}
          </Button>
        </div>

        {weightedRate === null ? (
          <p className="text-xs text-text-muted">{t("roi.calculator.hint")}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 rounded-lg bg-surface-2 p-3.5">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                {t("roi.calculator.totalLabel")}
              </p>
              <p className="mt-1 truncate text-2xl font-semibold tabular-nums text-text-primary">
                {formatCurrency(totalAmount)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                {t("roi.calculator.weightedRateLabel")}
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-text-primary">
                {weightedRate.toFixed(1)}%
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
