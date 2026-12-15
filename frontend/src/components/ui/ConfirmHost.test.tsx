import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ConfirmHost } from "./ConfirmHost";
import { confirmAction } from "@/lib/confirm";
import { setLanguage } from "@/lib/i18n";

let root: Root;
let container: HTMLDivElement;
beforeEach(async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  setLanguage("en");
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<ConfirmHost />));
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  delete window.Telegram;
});

const buttonNamed = (name: string) => [...container.querySelectorAll("button")].find((button) => button.textContent === name)!;

it("resolves true on confirm and closes", async () => {
  let answer: Promise<boolean> = Promise.resolve(false);
  act(() => { answer = confirmAction({ message: "Delete the test record?", tone: "danger" }); });
  expect(container.querySelector('[role="alertdialog"]')?.textContent).toContain("Delete the test record?");
  expect(document.activeElement).toBe(buttonNamed("Cancel"));
  act(() => buttonNamed("Confirm").click());
  await expect(answer).resolves.toBe(true);
  expect(container.querySelector('[role="alertdialog"]')).toBeNull();
});

it("resolves false on Escape", async () => {
  let answer: Promise<boolean> = Promise.resolve(true);
  act(() => { answer = confirmAction("Apply rules?"); });
  act(() => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
  await expect(answer).resolves.toBe(false);
});

it("never uses the blocking browser dialog while the host is mounted", async () => {
  const native = vi.spyOn(window, "confirm");
  act(() => { void confirmAction("Remove?"); });
  expect(native).not.toHaveBeenCalled();
  act(() => buttonNamed("Cancel").click());
});

it("uses Telegram's native popup inside the Mini App", async () => {
  const showConfirm = vi.fn((_message: string, callback?: (confirmed: boolean) => void) => callback?.(true));
  window.Telegram = { WebApp: { initData: "query_id=test-only", isVersionAtLeast: () => true, showConfirm } };
  await expect(confirmAction("Unlink?")).resolves.toBe(true);
  expect(showConfirm).toHaveBeenCalledWith("Unlink?", expect.any(Function));
  expect(container.querySelector('[role="alertdialog"]')).toBeNull();
});
