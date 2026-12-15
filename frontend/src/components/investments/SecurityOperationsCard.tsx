import { type FormEvent, type ReactNode, useId } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { IconButton } from "@/components/ui/IconButton";
import { Input, Label, Select } from "@/components/ui/Input";
import {
  useCreateSecurityDividend,
  useCreateSecurityTrade,
  useDeleteSecurityDividend,
  useDeleteSecurityTrade,
  useSetSecurityPrice,
} from "@/hooks/useInvestments";
import { confirmAction } from "@/lib/confirm";
import { formatQuantity, formatTransactionDate } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { localIsoDate } from "@/lib/date";
import type { SecurityPosition } from "@/types";
import { money } from "./PositionsTable";

function Field({ id, label, children }: { id: string; label: string; children: (id: string) => ReactNode }) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      {children(id)}
    </div>
  );
}

/** Trades, dividends and price updates for one security, plus its history. */
export function SecurityOperationsCard({ active }: { active: SecurityPosition | undefined }) {
  const { t } = useTranslation();
  const id = useId();
  // Computed per render (not at module load) so a tab left open past midnight
  // still defaults new records to the current local date.
  const today = localIsoDate();
  const tradeMutation = useCreateSecurityTrade();
  const dividendMutation = useCreateSecurityDividend();
  const priceMutation = useSetSecurityPrice();
  const deleteTrade = useDeleteSecurityTrade();
  const deleteDividend = useDeleteSecurityDividend();

  function submitEvent(event: FormEvent<HTMLFormElement>, kind: "trade" | "dividend" | "price") {
    event.preventDefault();
    if (!active) return;
    // Reset only after the server accepted it, so a failed save keeps input.
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const rate = form.get("rate") ? String(form.get("rate")) : null;
    const onSuccess = () => formElement.reset();
    if (kind === "trade") tradeMutation.mutate({ assetId: active.asset_id, body: { type: form.get("type"), quantity: form.get("quantity"), price_per_unit: form.get("price"), fee: form.get("fee") || "0", date: form.get("date"), exchange_rate_to_kzt: rate } }, { onSuccess });
    if (kind === "dividend") dividendMutation.mutate({ assetId: active.asset_id, body: { gross_amount: form.get("gross"), tax_amount: form.get("tax") || "0", date: form.get("date"), exchange_rate_to_kzt: rate } }, { onSuccess });
    if (kind === "price") priceMutation.mutate({ assetId: active.asset_id, body: { price_per_unit: form.get("price"), as_of_date: form.get("date"), exchange_rate_to_kzt: rate } }, { onSuccess });
  }

  async function remove(entry: { text: string; date: string; remove: () => void }) {
    const confirmed = await confirmAction({
      message: t("investments.deleteConfirm", { text: entry.text, date: formatTransactionDate(entry.date, true) }),
      tone: "danger",
      confirmLabel: t("common.delete"),
    });
    if (confirmed) entry.remove();
  }

  const history = active
    ? [
        ...active.trades.map((trade) => ({
          key: `trade-${trade.id}`,
          date: trade.date,
          text: `${t(trade.type === "buy" ? "investments.buy" : "investments.sell")} ${formatQuantity(trade.quantity)} × ${money(trade.price_per_unit, active.currency)}`,
          remove: () => deleteTrade.mutate(trade.id),
        })),
        ...active.dividends.map((dividend) => ({
          key: `dividend-${dividend.id}`,
          date: dividend.date,
          text: `${t("investments.dividend")} ${money(dividend.net_amount, active.currency)}`,
          remove: () => deleteDividend.mutate(dividend.id),
        })),
      ].sort((a, b) => b.date.localeCompare(a.date))
    : [];
  const failed = tradeMutation.isError || dividendMutation.isError || priceMutation.isError;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{active ? `${active.ticker} · ${t("investments.operations")}` : t("investments.operations")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {!active ? (
          <p className="text-sm text-text-muted">{t("investments.selectSecurity")}</p>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {([
                ["investments.realized", active.realized_profit],
                ["investments.unrealized", active.unrealized_profit],
                ["investments.dividends", active.net_dividends],
                ["investments.costBasis", active.cost_basis],
              ] as const).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-text-muted">{t(label)}</dt>
                  <dd className="font-semibold tabular-nums text-text-primary">{money(value, active.currency)}</dd>
                </div>
              ))}
            </dl>

            {failed && <p className="text-sm text-danger" role="alert">{t("investments.saveError")}</p>}

            <form className="space-y-3 border-t border-border pt-4" onSubmit={(event) => submitEvent(event, "trade")} aria-labelledby={`${id}-trade`}>
              <h3 id={`${id}-trade`} className="text-sm font-semibold text-text-primary">{t("investments.tradeTitle")}</h3>
              <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                <Field id={`${id}-trade-type`} label={t("investments.tradeType")}>
                  {(fieldId) => (
                    <Select id={fieldId} name="type">
                      <option value="buy">{t("investments.buy")}</option>
                      <option value="sell">{t("investments.sell")}</option>
                    </Select>
                  )}
                </Field>
                <Field id={`${id}-trade-quantity`} label={t("investments.quantity")}>
                  {(fieldId) => <Input id={fieldId} name="quantity" type="number" inputMode="decimal" step="any" min="0" required />}
                </Field>
                <Field id={`${id}-trade-price`} label={t("investments.price")}>
                  {(fieldId) => <Input id={fieldId} name="price" type="number" inputMode="decimal" step="any" required />}
                </Field>
                <Field id={`${id}-trade-fee`} label={t("investments.feeOptional")}>
                  {(fieldId) => <Input id={fieldId} name="fee" type="number" inputMode="decimal" step="any" />}
                </Field>
                <Field id={`${id}-trade-date`} label={t("investments.date")}>
                  {(fieldId) => <Input id={fieldId} name="date" type="date" required defaultValue={today} />}
                </Field>
                <Field id={`${id}-trade-rate`} label={t("investments.rate")}>
                  {(fieldId) => <Input id={fieldId} name="rate" type="number" inputMode="decimal" step="any" />}
                </Field>
              </div>
              <Button className="w-full sm:w-auto" disabled={tradeMutation.isPending}>{t("investments.saveTrade")}</Button>
            </form>

            <form className="space-y-3 border-t border-border pt-4" onSubmit={(event) => submitEvent(event, "dividend")} aria-labelledby={`${id}-dividend`}>
              <h3 id={`${id}-dividend`} className="text-sm font-semibold text-text-primary">{t("investments.dividendTitle")}</h3>
              <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                <Field id={`${id}-dividend-gross`} label={t("investments.gross")}>
                  {(fieldId) => <Input id={fieldId} name="gross" type="number" inputMode="decimal" step="any" required />}
                </Field>
                <Field id={`${id}-dividend-tax`} label={t("investments.taxOptional")}>
                  {(fieldId) => <Input id={fieldId} name="tax" type="number" inputMode="decimal" step="any" />}
                </Field>
                <Field id={`${id}-dividend-date`} label={t("investments.date")}>
                  {(fieldId) => <Input id={fieldId} name="date" type="date" required defaultValue={today} />}
                </Field>
                <Field id={`${id}-dividend-rate`} label={t("investments.rate")}>
                  {(fieldId) => <Input id={fieldId} name="rate" type="number" inputMode="decimal" step="any" />}
                </Field>
              </div>
              <Button variant="secondary" className="w-full sm:w-auto" disabled={dividendMutation.isPending}>{t("investments.saveDividend")}</Button>
            </form>

            <form className="space-y-3 border-t border-border pt-4" onSubmit={(event) => submitEvent(event, "price")} aria-labelledby={`${id}-price`}>
              <h3 id={`${id}-price`} className="text-sm font-semibold text-text-primary">{t("investments.priceTitle")}</h3>
              <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                <Field id={`${id}-price-value`} label={t("investments.currentPrice")}>
                  {(fieldId) => <Input id={fieldId} name="price" type="number" inputMode="decimal" step="any" required />}
                </Field>
                <Field id={`${id}-price-date`} label={t("investments.date")}>
                  {(fieldId) => <Input id={fieldId} name="date" type="date" required defaultValue={today} />}
                </Field>
                <Field id={`${id}-price-rate`} label={t("investments.rate")}>
                  {(fieldId) => <Input id={fieldId} name="rate" type="number" inputMode="decimal" step="any" />}
                </Field>
              </div>
              <Button variant="secondary" className="w-full sm:w-auto" disabled={priceMutation.isPending}>{t("investments.updatePrice")}</Button>
            </form>

            {history.length > 0 && (
              <section className="border-t border-border pt-4" aria-labelledby={`${id}-history`}>
                <h3 id={`${id}-history`} className="text-sm font-semibold text-text-primary">{t("investments.history")}</h3>
                <ul className="mt-2 divide-y divide-border text-sm">
                  {history.map((entry) => (
                    <li key={entry.key} className="flex items-center justify-between gap-3 py-1">
                      <span className="min-w-0 truncate text-text-secondary">
                        <span className="tabular-nums text-text-muted">{formatTransactionDate(entry.date, true)}</span> · {entry.text}
                      </span>
                      <IconButton
                        label={t("common.actionFor", { action: t("common.delete"), name: entry.text })}
                        tone="danger"
                        onClick={() => void remove(entry)}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </IconButton>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
