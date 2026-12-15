import { act, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useModalFocus } from "./useModalFocus";

function Modal({ open, onEscape, initialFocus }: { open: boolean; onEscape?: () => void; initialFocus?: "first" | "container" }) {
  const ref = useRef<HTMLDivElement>(null);
  useModalFocus(open, ref, { onEscape, initialFocus });
  if (!open) return null;
  return (
    <div ref={ref} role="dialog" aria-modal="true" data-testid="modal">
      <button type="button">first</button>
      <button type="button">last</button>
    </div>
  );
}

function Harness({ onEscape, initialFocus }: { onEscape?: () => void; initialFocus?: "first" | "container" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>opener</button>
      <button type="button" onClick={() => setOpen(false)} data-testid="close-outside">close</button>
      <Modal open={open} onEscape={onEscape ?? (() => setOpen(false))} initialFocus={initialFocus} />
    </>
  );
}

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  document.body.style.overflow = "";
});

function button(name: string): HTMLButtonElement {
  return [...container.querySelectorAll("button")].find((element) => element.textContent === name)!;
}

function press(key: string, shiftKey = false) {
  act(() => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key, shiftKey, bubbles: true, cancelable: true }));
  });
}

async function openModal(props: Parameters<typeof Harness>[0] = {}) {
  await act(async () => root.render(<Harness {...props} />));
  button("opener").focus();
  await act(async () => button("opener").click());
}

describe("useModalFocus", () => {
  it("moves focus into the modal and locks page scroll", async () => {
    await openModal();
    expect(document.activeElement).toBe(container.querySelector("[data-testid=modal]"));
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("can focus the first control instead", async () => {
    await openModal({ initialFocus: "first" });
    expect(document.activeElement).toBe(button("first"));
  });

  it("keeps Tab cycling inside", async () => {
    await openModal({ initialFocus: "first" });
    button("last").focus();
    press("Tab");
    expect(document.activeElement).toBe(button("first"));
    press("Tab", true);
    expect(document.activeElement).toBe(button("last"));
  });

  it("closes on Escape and returns focus to the opener", async () => {
    await openModal();
    press("Escape");
    expect(container.querySelector("[data-testid=modal]")).toBeNull();
    expect(document.activeElement).toBe(button("opener"));
    expect(document.body.style.overflow).toBe("");
  });

  it("ignores Escape when the modal must be answered explicitly", async () => {
    const onEscape = vi.fn();
    await act(async () => root.render(<Modal open onEscape={undefined} />));
    press("Escape");
    expect(onEscape).not.toHaveBeenCalled();
    expect(container.querySelector("[data-testid=modal]")).not.toBeNull();
  });
});
