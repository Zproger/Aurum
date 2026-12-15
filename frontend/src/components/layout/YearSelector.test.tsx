import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it } from "vitest";
import { YearSelector } from "./YearSelector";

function Harness() {
  const [year, setYear] = useState(2025);
  return <YearSelector years={[2024, 2025, 2026]} year={year} onChange={setYear} />;
}

let root: Root;
let container: HTMLDivElement;
beforeEach(async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<Harness />));
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const trigger = () => container.querySelector<HTMLButtonElement>('[aria-haspopup="listbox"]')!;
function key(name: string) {
  act(() => {
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
  });
}

it("opens with ArrowDown on the selected year and walks the list", () => {
  trigger().focus();
  key("ArrowDown");
  expect(document.activeElement?.textContent).toBe("2025");
  key("ArrowDown");
  expect(document.activeElement?.textContent).toBe("2024");
  key("Home");
  expect(document.activeElement?.textContent).toBe("2026");
  act(() => (document.activeElement as HTMLButtonElement).click());
  expect(trigger().textContent).toBe("2026");
  expect(document.activeElement).toBe(trigger());
});

it("closes on Escape and returns focus to the trigger", () => {
  trigger().focus();
  key("ArrowDown");
  key("Escape");
  expect(container.querySelector('[role="listbox"]')).toBeNull();
  expect(document.activeElement).toBe(trigger());
});
