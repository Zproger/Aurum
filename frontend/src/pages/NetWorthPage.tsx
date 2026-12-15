import { useState } from "react";
import { Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { NetWorthChart } from "@/components/networth/NetWorthChart";
import { AssetAllocationCard } from "@/components/networth/AssetAllocationCard";
import { CapitalRoleSummaryCard } from "@/components/networth/CapitalRoleSummaryCard";
import { RiskAllocationCard } from "@/components/networth/RiskAllocationCard";
import { AssetsTable } from "@/components/networth/AssetsTable";
import { AssetFormModal } from "@/components/networth/AssetFormModal";
import { QueryStateNotice } from "@/components/ui/QueryStateNotice";
import { AlertBanner } from "@/components/insights/AlertBanner";
import { useNetWorthSummary } from "@/hooks/useNetWorth";
import { useAcceptAssetProjection, useAssetRevaluationReminders, useAssets, useDeleteAsset } from "@/hooks/useAssets";
import { formatCurrency, formatTransactionDate } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { queryDisplayState } from "@/lib/queryDisplayState";
import type { Asset, AssetRevaluationReminder, NetWorthRange } from "@/types";
import { useStoredChoice } from "@/hooks/useStoredChoice";
import { confirmAction } from "@/lib/confirm";
import { PageHeader } from "@/components/ui/Page";

const NET_WORTH_RANGES: readonly NetWorthRange[] = ["30d", "90d", "1y", "5y", "all"];

interface AssetRevaluationReminderCardProps {
  reminder: AssetRevaluationReminder;
  asset?: Asset;
  isPending: boolean;
  onAccept: (assetId: number) => void;
  onEnterMarketValue: (asset: Asset) => void;
}

export function AssetRevaluationReminderCard({ reminder, asset, isPending, onAccept, onEnterMarketValue }: AssetRevaluationReminderCardProps) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-text-primary sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium">{t("netWorth.revaluation.title")}</p>
        <p className="mt-1 text-text-secondary">
          {t("netWorth.revaluation.message", { name: reminder.asset_name, date: formatTransactionDate(reminder.latest_market_value_date) })}
        </p>
      </div>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <Button className="w-full sm:w-auto" variant="ghost" onClick={() => asset && onEnterMarketValue(asset)} disabled={!asset}>
          {t("netWorth.revaluation.enterMarketValue")}
        </Button>
        <Button className="w-full sm:w-auto" onClick={() => onAccept(reminder.asset_id)} disabled={isPending}>
          {t("netWorth.revaluation.accept", { value: formatCurrency(reminder.projected_value) })}
        </Button>
      </div>
    </div>
  );
}

export function NetWorthPage() {
  const { t, currency } = useTranslation();
  // Defaults to 5 years: a short window can show a dip whenever spending
  // briefly outpaces recorded income, which reads as decline even though
  // the long-run trend is up — 5y is long enough to make that trend visible.
  // 90 days by default: a 5-year window over a short history drew a flat line
  // with a misleading "+N for the period". The user's own pick is remembered.
  const [range, setRange] = useStoredChoice<NetWorthRange>("aurum:net-worth-range", NET_WORTH_RANGES, "90d");
  const { data: summary, isLoading: isSummaryLoading, isError: isSummaryError } = useNetWorthSummary(range);
  const { data: assets, isLoading: isAssetsLoading, isError: isAssetsError } = useAssets();
  const summaryState = queryDisplayState(summary !== undefined, isSummaryLoading, isSummaryError);
  const assetsState = queryDisplayState(assets !== undefined, isAssetsLoading, isAssetsError);
  const { data: revaluationReminders } = useAssetRevaluationReminders();
  const deleteAsset = useDeleteAsset();
  const acceptProjection = useAcceptAssetProjection();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [recordValuationOnSave, setRecordValuationOnSave] = useState(false);

  function openCreateModal() {
    setEditingAsset(null);
    setRecordValuationOnSave(false);
    setModalOpen(true);
  }

  function openEditModal(asset: Asset) {
    setEditingAsset(asset);
    setRecordValuationOnSave(false);
    setModalOpen(true);
  }

  function openMarketValuationModal(asset: Asset) {
    setEditingAsset(asset);
    setRecordValuationOnSave(true);
    setModalOpen(true);
  }

  async function handleDelete(asset: Asset) {
    if (await confirmAction({ message: t("netWorth.confirmDeleteAsset", { name: asset.name }), tone: "danger" })) {
      deleteAsset.mutate(asset.id);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title={t("nav.netWorth")} />
      <AlertBanner />

      {(revaluationReminders ?? []).map((reminder) => (
        <AssetRevaluationReminderCard
          key={reminder.asset_id}
          reminder={reminder}
          asset={assets?.find((item) => item.id === reminder.asset_id)}
          isPending={acceptProjection.isPending}
          onAccept={(assetId) => acceptProjection.mutate(assetId)}
          onEnterMarketValue={openMarketValuationModal}
        />
      ))}

      <QueryStateNotice state={summaryState} unavailableText={t("netWorth.unavailable")} staleText={t("netWorth.stale")} />

      <NetWorthChart
        summary={summary}
        isLoading={summaryState === "loading"}
        unavailable={summaryState === "unavailable"}
        range={range}
        onRangeChange={setRange}
      />

      {/* Without data the breakdown cards would render as an empty portfolio, so they are hidden. */}
      {summaryState !== "unavailable" && (
        <>
          <AssetAllocationCard
            breakdown={summary?.breakdown ?? []}
            currency={summary?.reporting_currency ?? currency}
            isLoading={isSummaryLoading}
          />

          <CapitalRoleSummaryCard
            roles={summary?.capital_roles ?? []}
            currency={summary?.reporting_currency ?? currency}
            isLoading={isSummaryLoading}
          />

          <RiskAllocationCard
            riskLevels={summary?.risk_levels ?? []}
            currency={summary?.reporting_currency ?? currency}
            isLoading={isSummaryLoading}
          />
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("netWorth.myAssetsTitle")}</CardTitle>
          <Button onClick={openCreateModal}>
            <Plus size={16} />
            {t("common.add")}
          </Button>
        </CardHeader>
        <CardContent>
          {assetsState === "stale" && (
            <QueryStateNotice state="stale" unavailableText="" staleText={t("netWorth.assetsStale")} className="mb-3" />
          )}
          {assetsState === "loading" ? (
            <p className="py-10 text-center text-sm text-text-muted">{t("common.loading")}</p>
          ) : assetsState === "unavailable" ? (
            <QueryStateNotice state="unavailable" unavailableText={t("netWorth.assetsUnavailable")} staleText="" />
          ) : (
            <AssetsTable onAdd={openCreateModal} items={assets ?? []} onEdit={openEditModal} onDelete={handleDelete} />
          )}
        </CardContent>
      </Card>

      <AssetFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        asset={editingAsset}
        recordValuationOnSave={recordValuationOnSave}
      />
    </div>
  );
}
