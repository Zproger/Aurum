import { PillSelector } from "@/components/layout/PillSelector";
import { useTranslation } from "@/lib/i18n";
import { rollingRangeOption } from "@/lib/rangeLabels";
import type { NetWorthRange } from "@/types";

interface RangeSelectorProps {
  value: NetWorthRange;
  onChange: (value: NetWorthRange) => void;
}

export function RangeSelector({ value, onChange }: RangeSelectorProps) {
  const { t } = useTranslation();
  const ranges: Array<{ value: NetWorthRange; label: string; ariaLabel?: string }> = [
    rollingRangeOption("30d", t),
    rollingRangeOption("90d", t),
    rollingRangeOption("1y", t),
    rollingRangeOption("5y", t),
    { value: "all", label: t("common.allShort") },
  ];

  return <PillSelector options={ranges} value={value} onChange={onChange} ariaLabel={t("common.period")} />;
}
