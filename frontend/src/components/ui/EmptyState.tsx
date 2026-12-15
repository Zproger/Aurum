import type { LucideIcon } from "lucide-react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/lib/i18n";

interface EmptyStateProps {
  icon: LucideIcon;
  message: string;
  /** Shows an "Add" button that starts creating the first item. */
  onAdd?: () => void;
  addLabel?: string;
}

/** Empty list placeholder: an icon, the explanation and, where the list can
 * be filled from here, the action that does it. */
export function EmptyState({ icon: Icon, message, onAdd, addLabel }: EmptyStateProps) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-surface-2 text-text-muted">
        <Icon size={22} aria-hidden="true" />
      </span>
      <p className="max-w-sm text-sm text-text-muted">{message}</p>
      {onAdd && (
        <Button variant="secondary" onClick={onAdd}>
          <Plus size={16} aria-hidden="true" />
          {addLabel ?? t("common.add")}
        </Button>
      )}
    </div>
  );
}
