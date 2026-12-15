import { formatExactCurrency, formatQuantity } from "@/lib/format";
import { AMOUNT_TONE_CLASS, amountTone } from "@/lib/amountTone";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { SecurityPosition } from "@/types";

export function money(value: string | null, currency: string): string {
  return value === null ? "—" : formatExactCurrency(value, currency);
}

interface PositionsTableProps {
  positions: SecurityPosition[];
  activeId: number | undefined;
  onSelect: (assetId: number) => void;
}

/** Positions list; a row is picked through the button on its ticker, so
 * keyboard and screen-reader users can choose it too (the row click is only
 * a larger mouse target for the same action). */
export function PositionsTable({ positions, activeId, onSelect }: PositionsTableProps) {
  const { t } = useTranslation();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="text-left text-text-muted">
            <th scope="col" className="py-2 font-medium">{t("investments.ticker")}</th>
            <th scope="col" className="py-2 text-right font-medium">{t("investments.quantity")}</th>
            <th scope="col" className="py-2 text-right font-medium">{t("investments.average")}</th>
            <th scope="col" className="py-2 text-right font-medium">{t("investments.value")}</th>
            <th scope="col" className="py-2 text-right font-medium">{t("investments.result")}</th>
          </tr>
        </thead>
        <tbody>
          {positions.map((row) => {
            const active = row.asset_id === activeId;
            return (
              <tr
                key={row.asset_id}
                onClick={() => onSelect(row.asset_id)}
                className={cn("cursor-pointer border-t border-border tabular-nums hover:bg-surface-2", active && "bg-surface-2")}
              >
                <td className="py-1">
                  <button
                    type="button"
                    aria-pressed={active}
                    aria-label={t("investments.selectRow", { ticker: row.ticker })}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelect(row.asset_id);
                    }}
                    className="flex min-h-11 w-full flex-col items-start justify-center rounded-md px-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <span className="font-medium text-text-primary">{row.ticker}</span>
                    <span className="text-xs text-text-muted">{row.name}</span>
                  </button>
                </td>
                <td className="text-right">{formatQuantity(row.quantity)}</td>
                <td className="text-right">{money(row.average_cost, row.currency)}</td>
                <td className="text-right">{money(row.current_value, row.currency)}</td>
                <td className={cn("text-right", AMOUNT_TONE_CLASS[amountTone(row.total_return, { fractionDigits: 2 })])}>
                  {money(row.total_return, row.currency)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
