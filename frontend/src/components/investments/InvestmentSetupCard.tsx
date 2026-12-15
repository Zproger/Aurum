import { type FormEvent, useId } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Label, Select } from "@/components/ui/Input";
import { QueryStateNotice } from "@/components/ui/QueryStateNotice";
import { useCreateInvestmentPortfolio, useCreateSecurity } from "@/hooks/useInvestments";
import { useTranslation } from "@/lib/i18n";
import type { QueryDisplayState } from "@/lib/queryDisplayState";
import type { Account, InvestmentPortfolio } from "@/types";

interface InvestmentSetupCardProps {
  investmentAccounts: Account[];
  portfolios: InvestmentPortfolio[];
  accountsState: QueryDisplayState;
  portfoliosState: QueryDisplayState;
}

/** Creating portfolios and securities: the two set-up steps before trades. */
export function InvestmentSetupCard({ investmentAccounts, portfolios, accountsState, portfoliosState }: InvestmentSetupCardProps) {
  const { t } = useTranslation();
  const id = useId();
  const portfolioMutation = useCreateInvestmentPortfolio();
  const securityMutation = useCreateSecurity();

  function submitPortfolio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Captured now: React clears event.currentTarget after the handler, and
    // the form is reset only once the server accepted the data.
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    portfolioMutation.mutate(
      { name: String(form.get("name")), account_id: Number(form.get("account")) },
      { onSuccess: () => formElement.reset() }
    );
  }

  function submitSecurity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    securityMutation.mutate(
      {
        portfolio_id: Number(form.get("portfolio")),
        name: form.get("name"),
        ticker: form.get("ticker"),
        isin: form.get("isin") || null,
        exchange: form.get("exchange") || null,
        currency: String(form.get("currency")).toUpperCase(),
      },
      { onSuccess: () => formElement.reset() }
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("nav.investments")}</CardTitle>
      </CardHeader>
      <CardContent>
        {/* "Create an account" is only true once the account list actually loaded. */}
        {accountsState === "unavailable" && <QueryStateNotice state={accountsState} unavailableText={t("account.unavailable")} staleText="" className="mb-4" />}
        {portfoliosState === "unavailable" && <QueryStateNotice state={portfoliosState} unavailableText={t("investments.portfoliosUnavailable")} staleText="" className="mb-4" />}
        {accountsState !== "unavailable" && !investmentAccounts.length && <p className="mb-4 text-sm text-warning">{t("investments.needAccount")}</p>}

        <div className="grid gap-6 lg:grid-cols-2">
          <form className="space-y-3" onSubmit={submitPortfolio} aria-labelledby={`${id}-portfolio-title`}>
            <h3 id={`${id}-portfolio-title`} className="text-sm font-semibold text-text-primary">{t("investments.newPortfolio")}</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor={`${id}-portfolio-name`}>{t("investments.portfolioName")}</Label>
                <Input id={`${id}-portfolio-name`} name="name" required />
              </div>
              <div>
                <Label htmlFor={`${id}-portfolio-account`}>{t("investments.cashAccount")}</Label>
                <Select id={`${id}-portfolio-account`} name="account" required defaultValue="">
                  <option value="" disabled />
                  {investmentAccounts.map((account) => (
                    <option key={account.id} value={account.id}>{account.name} ({account.currency})</option>
                  ))}
                </Select>
              </div>
            </div>
            {portfolioMutation.isError && <p className="text-sm text-danger" role="alert">{t("investments.saveError")}</p>}
            <Button variant="secondary" className="w-full sm:w-auto" disabled={!investmentAccounts.length || portfolioMutation.isPending}>
              {t("investments.addPortfolio")}
            </Button>
          </form>

          <form className="space-y-3" onSubmit={submitSecurity} aria-labelledby={`${id}-security-title`}>
            <h3 id={`${id}-security-title`} className="text-sm font-semibold text-text-primary">{t("investments.newSecurity")}</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <Label htmlFor={`${id}-security-portfolio`}>{t("investments.portfolio")}</Label>
                <Select id={`${id}-security-portfolio`} name="portfolio" required defaultValue="">
                  <option value="" disabled />
                  {portfolios.map((portfolio) => <option key={portfolio.id} value={portfolio.id}>{portfolio.name}</option>)}
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor={`${id}-security-name`}>{t("investments.securityName")}</Label>
                <Input id={`${id}-security-name`} name="name" required />
              </div>
              <div>
                <Label htmlFor={`${id}-security-ticker`}>{t("investments.ticker")}</Label>
                <Input id={`${id}-security-ticker`} name="ticker" required autoCapitalize="characters" />
              </div>
              <div>
                <Label htmlFor={`${id}-security-isin`}>{t("investments.isin")}</Label>
                <Input id={`${id}-security-isin`} name="isin" autoCapitalize="characters" />
              </div>
              <div>
                <Label htmlFor={`${id}-security-exchange`}>{t("investments.exchangeOptional")}</Label>
                <Input id={`${id}-security-exchange`} name="exchange" />
              </div>
              <div>
                <Label htmlFor={`${id}-security-currency`}>{t("investments.currency")}</Label>
                <Input id={`${id}-security-currency`} name="currency" required minLength={3} maxLength={3} defaultValue="KZT" autoCapitalize="characters" />
              </div>
            </div>
            {securityMutation.isError && <p className="text-sm text-danger" role="alert">{t("investments.saveError")}</p>}
            <Button variant="secondary" className="w-full sm:w-auto" disabled={!portfolios.length || securityMutation.isPending}>
              {t("investments.addSecurity")}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
