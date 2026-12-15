import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useModalFocus } from "@/hooks/useModalFocus";
import { answerConfirm, registerConfirmHost, type ConfirmRequest } from "@/lib/confirm";
import { useTranslation } from "@/lib/i18n";

/** Renders the confirmation requested through lib/confirm.ts. Mounted once
 * at the app root; call sites just `await confirmAction(message)`. */
export function ConfirmHost() {
  const { t } = useTranslation();
  const [request, setRequest] = useState<ConfirmRequest | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const messageId = useId();

  useEffect(() => registerConfirmHost((pending) => setRequest(pending)), []);
  // Settle a pending request as "cancel" if the host unmounts.
  useEffect(() => () => answerConfirm(false), []);

  // The safe choice (Cancel) gets initial focus; Escape cancels.
  useModalFocus(request !== null, panelRef, { onEscape: () => answerConfirm(false), initialFocus: "first" });

  if (!request) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-scrim p-0 sm:items-center sm:p-4" onClick={() => answerConfirm(false)}>
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        className="w-full rounded-t-2xl border border-border bg-surface-1 p-5 shadow-xl sm:max-w-sm sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className="text-base font-semibold text-text-primary">{t("common.confirmTitle")}</h2>
        <p id={messageId} className="mt-2 whitespace-pre-line text-sm text-text-secondary">{request.message}</p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => answerConfirm(false)}>{t("common.cancel")}</Button>
          <Button variant={request.tone === "danger" ? "danger" : "primary"} onClick={() => answerConfirm(true)}>
            {request.confirmLabel ?? t("common.confirm")}
          </Button>
        </div>
      </div>
    </div>
  );
}
