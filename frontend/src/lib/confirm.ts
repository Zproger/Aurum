import { telegramWebApp } from "@/lib/telegram";

export interface ConfirmRequest {
  message: string;
  /** Label of the confirming button; defaults to "Confirm". */
  confirmLabel?: string;
  /** "danger" for destructive actions (delete, remove, unlink). */
  tone?: "danger" | "default";
}

interface PendingConfirm extends ConfirmRequest {
  resolve: (confirmed: boolean) => void;
}

type Listener = (pending: PendingConfirm | null) => void;

let listener: Listener | null = null;
let current: PendingConfirm | null = null;

/** Registered by ConfirmHost (mounted once at the app root). */
export function registerConfirmHost(next: Listener): () => void {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}

function settle(confirmed: boolean) {
  const pending = current;
  current = null;
  listener?.(null);
  pending?.resolve(confirmed);
}

export function answerConfirm(confirmed: boolean): void {
  settle(confirmed);
}

/** Asks the user to confirm an action and resolves with their answer —
 * the in-app replacement for window.confirm(), which blocks the page,
 * cannot be styled and is suppressed inside Telegram's webview. Inside a
 * Telegram Mini App the native confirmation popup is used instead. */
export function confirmAction(request: ConfirmRequest | string): Promise<boolean> {
  const options = typeof request === "string" ? { message: request } : request;
  const webApp = telegramWebApp();
  if (webApp?.showConfirm && (webApp.isVersionAtLeast?.("6.2") ?? false)) {
    return new Promise((resolve) => webApp.showConfirm!(options.message, (confirmed) => resolve(Boolean(confirmed))));
  }
  // No host mounted (isolated component tests, early boot): the browser's
  // own dialog keeps the action guarded rather than silently confirming.
  if (!listener) return Promise.resolve(window.confirm(options.message));
  // A new request supersedes an unanswered one, which counts as cancelled.
  if (current) settle(false);
  return new Promise((resolve) => {
    current = { ...options, resolve };
    listener?.(current);
  });
}
