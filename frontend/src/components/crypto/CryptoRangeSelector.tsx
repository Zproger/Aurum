import { PillSelector } from "@/components/layout/PillSelector";
import { useTranslation } from "@/lib/i18n";
import { rollingRangeOption } from "@/lib/rangeLabels";
import type { CryptoRange } from "@/types";

interface CryptoRangeSelectorProps {
  value: CryptoRange;
  onChange: (value: CryptoRange) => void;
}

export function CryptoRangeSelector({ value, onChange }: CryptoRangeSelectorProps) {
  const { t } = useTranslation();
  const ranges: Array<{ value: CryptoRange; label: string; ariaLabel?: string }> = [
    rollingRangeOption("7d", t),
    rollingRangeOption("30d", t),
    rollingRangeOption("90d", t),
    { value: "all", label: t("common.allShort") },
  ];

  return <PillSelector options={ranges} value={value} onChange={onChange} ariaLabel={t("common.period")} />;
}
