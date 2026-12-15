import { useState } from "react";
import { RoiCalculatorCard } from "@/components/roi/RoiCalculatorCard";
import { RoiProjectionCard } from "@/components/roi/RoiProjectionCard";
import { PageHeader } from "@/components/ui/Page";
import { useTranslation } from "@/lib/i18n";
import { ROI_EXAMPLE, roiFigures } from "@/lib/roi";

export function RoiPage() {
  const { t } = useTranslation();
  const [investment, setInvestment] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState("");

  const investmentAmount = Number(investment);
  const monthlyAmount = Number(monthlyIncome);
  const hasInputs = investment !== "" && monthlyIncome !== "" && investmentAmount > 0;

  const { annualRoiPercent, paybackYears } = hasInputs ? roiFigures(investmentAmount, monthlyAmount) : { annualRoiPercent: null, paybackYears: null };

  return (
    <div className="space-y-5">
      <PageHeader title={t("nav.roi")} />
      <RoiCalculatorCard
        investment={investment}
        onInvestmentChange={setInvestment}
        monthlyIncome={monthlyIncome}
        onMonthlyIncomeChange={setMonthlyIncome}
        annualRoiPercent={annualRoiPercent}
        paybackYears={paybackYears}
        onUseExample={() => {
          setInvestment(String(ROI_EXAMPLE.investment));
          setMonthlyIncome(String(ROI_EXAMPLE.monthlyIncome));
        }}
      />

      {annualRoiPercent !== null && (
        <RoiProjectionCard
          investmentAmount={investmentAmount}
          annualIncome={monthlyAmount * 12}
          annualRoiPercent={annualRoiPercent}
        />
      )}
    </div>
  );
}
