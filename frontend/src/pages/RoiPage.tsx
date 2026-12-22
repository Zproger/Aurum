import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RoiCalculatorCard } from "@/components/roi/RoiCalculatorCard";
import { RoiProjectionCard } from "@/components/roi/RoiProjectionCard";
import { saveRoiDeposits, type RoiDepositApiItem, type RoiDepositSaveItem } from "@/api/roi";
import { useRoiDeposits } from "@/hooks/useRoi";
import { trimTrailingZeros } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { parseRoiDeposits, totalRoiPrincipal, weightedAverageRate, type RoiDepositRow } from "@/lib/roi";

function toSaveItems(rows: RoiDepositRow[]): RoiDepositSaveItem[] {
  return rows.map((row) => {
    const amount = row.amount.trim() === "" ? null : Number(row.amount);
    const rate = row.rate.trim() === "" ? null : Number(row.rate);
    return {
      name: row.name.trim() === "" ? null : row.name.trim(),
      amount: amount !== null && Number.isFinite(amount) ? String(amount) : null,
      rate: rate !== null && Number.isFinite(rate) ? String(rate) : null,
    };
  });
}

function fromApiRows(items: RoiDepositApiItem[]): RoiDepositRow[] {
  if (items.length === 0) return [{ id: 1, name: "", amount: "", rate: "" }];
  return items.map((item) => ({
    id: item.id,
    name: item.name ?? "",
    amount: item.amount === null ? "" : trimTrailingZeros(item.amount),
    rate: item.rate === null ? "" : trimTrailingZeros(item.rate),
  }));
}

export function RoiPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: saved, isLoading } = useRoiDeposits();
  const [deposits, setDeposits] = useState<RoiDepositRow[] | null>(null);
  const nextId = useRef(1);
  const hydrateRef = useRef(false);
  const lastSavedRef = useRef("");
  const queuedRef = useRef<RoiDepositSaveItem[] | null>(null);
  const savingRef = useRef(false);

  // Hydrate the editable rows from the DB once per mount; after that local
  // state is the source of truth and every edit is written back below.
  useEffect(() => {
    if (hydrateRef.current || saved === undefined) return;
    hydrateRef.current = true;
    const rows = fromApiRows(saved);
    nextId.current = Math.max(0, ...rows.map((row) => row.id)) + 1;
    lastSavedRef.current = JSON.stringify(toSaveItems(rows));
    setDeposits(rows);
  }, [saved]);

  // Persist every edit immediately, serializing requests through a queue so
  // rapid typing can never let an older PUT land after a newer one. Edits
  // made while a save is in flight collapse into a single follow-up save.
  useEffect(() => {
    if (!hydrateRef.current || deposits === null) return;
    const items = toSaveItems(deposits);
    const serialized = JSON.stringify(items);
    if (serialized === lastSavedRef.current) return;
    // Optimistic cache so navigating away and back before the PUT resolves
    // still hydrates the freshest values.
    queryClient.setQueryData<RoiDepositApiItem[]>(
      ["roi-deposits"],
      deposits.map((_row, index) => ({
        id: saved?.[index]?.id ?? -(index + 1),
        name: items[index].name,
        amount: items[index].amount,
        rate: items[index].rate,
      }))
    );
    queuedRef.current = items;
    if (savingRef.current) return;
    savingRef.current = true;
    void (async () => {
      try {
        while (queuedRef.current) {
          const next = queuedRef.current;
          queuedRef.current = null;
          const key = JSON.stringify(next);
          if (key === lastSavedRef.current) continue;
          lastSavedRef.current = key;
          const result = await saveRoiDeposits(next);
          queryClient.setQueryData(["roi-deposits"], result);
        }
      } catch {
        // Clear the marker so the next edit retries instead of staying stuck.
        lastSavedRef.current = "";
      } finally {
        savingRef.current = false;
      }
    })();
  }, [deposits, queryClient, saved]);

  function updateDeposit(id: number, field: "name" | "amount" | "rate", value: string) {
    setDeposits((rows) => rows?.map((row) => (row.id === id ? { ...row, [field]: value } : row)) ?? rows);
  }

  function addDeposit() {
    const id = nextId.current++;
    setDeposits((rows) => (rows ? [...rows, { id, name: "", amount: "", rate: "" }] : rows));
  }

  function removeDeposit(id: number) {
    setDeposits((rows) => (rows && rows.length > 1 ? rows.filter((row) => row.id !== id) : rows));
  }

  if (isLoading || deposits === null) {
    return (
      <p className="py-10 text-center text-sm text-text-muted">{t("common.loading")}</p>
    );
  }

  const parsed = parseRoiDeposits(deposits);
  const hasInputs = parsed.length > 0;
  const totalAmount = totalRoiPrincipal(parsed);
  const averageRate = weightedAverageRate(parsed);

  return (
    <div className="space-y-5">
      <RoiCalculatorCard
        deposits={deposits}
        onDepositChange={updateDeposit}
        onAddDeposit={addDeposit}
        onRemoveDeposit={removeDeposit}
        totalAmount={totalAmount}
        weightedRate={averageRate}
      />

      {hasInputs && <RoiProjectionCard deposits={parsed} />}
    </div>
  );
}
