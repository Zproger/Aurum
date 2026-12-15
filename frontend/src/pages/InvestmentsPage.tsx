import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useAccounts } from "@/hooks/useAccounts";
import { useInvestmentPortfolios, useInvestmentPositions } from "@/hooks/useInvestments";
import { QueryStateNotice } from "@/components/ui/QueryStateNotice";
import { useTranslation } from "@/lib/i18n";
import { queryDisplayState } from "@/lib/queryDisplayState";
import { TradernetCard } from "@/components/investments/TradernetCard";
import { InvestmentSetupCard } from "@/components/investments/InvestmentSetupCard";
import { PositionsTable } from "@/components/investments/PositionsTable";
import { SecurityOperationsCard } from "@/components/investments/SecurityOperationsCard";
import { PageHeader } from "@/components/ui/Page";

export function InvestmentsPage() {
  const { t } = useTranslation();
  const { data: accountsData, isError: isAccountsError } = useAccounts();
  const accounts = accountsData ?? [];
  const { data: portfoliosData, isLoading: isPortfoliosLoading, isError: isPortfoliosError } = useInvestmentPortfolios();
  const portfolios = portfoliosData ?? [];
  const { data: positionsData, isLoading, isError: isPositionsError } = useInvestmentPositions();
  const positions = positionsData ?? [];
  const positionsState = queryDisplayState(positionsData !== undefined, isLoading, isPositionsError);
  const accountsState = queryDisplayState(accountsData !== undefined, false, isAccountsError);
  const portfoliosState = queryDisplayState(portfoliosData !== undefined, isPortfoliosLoading, isPortfoliosError);
  const investmentAccounts = accounts.filter((row) => row.type === "investment" && !row.is_archived);
  const [selected, setSelected] = useState<number | null>(null);
  const active = useMemo(() => positions.find((row) => row.asset_id === selected) ?? positions[0], [positions, selected]);

  return (
    <div className="space-y-5">
      <PageHeader title={t("nav.investments")} />
      <TradernetCard />
      <InvestmentSetupCard
        investmentAccounts={investmentAccounts}
        portfolios={portfolios}
        accountsState={accountsState}
        portfoliosState={portfoliosState}
      />

      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>{t("investments.positions")}</CardTitle>
          </CardHeader>
          <CardContent>
            <QueryStateNotice state={positionsState} unavailableText={t("investments.unavailable")} staleText={t("investments.stale")} className="mb-3" />
            {positionsState === "loading" ? (
              <p className="text-sm text-text-muted">{t("common.loading")}</p>
            ) : positionsState === "unavailable" ? null : !positions.length ? (
              <p className="text-sm text-text-muted">{t("investments.empty")}</p>
            ) : (
              <PositionsTable positions={positions} activeId={active?.asset_id} onSelect={setSelected} />
            )}
          </CardContent>
        </Card>

        <SecurityOperationsCard active={active} />
      </div>
    </div>
  );
}
