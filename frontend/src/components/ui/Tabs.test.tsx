import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it } from "vitest";
import { Tabs } from "./Tabs";

function Harness() {
  const [value, setValue] = useState<"a" | "b" | "c">("a");
  return <Tabs label="Views" value={value} onChange={setValue} items={[{ value: "a", label: "A" }, { value: "b", label: "B" }, { value: "c", label: "C" }]} />;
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

const tabs = () => [...container.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
function key(name: string) {
  act(() => {
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
  });
}

it("exposes a single tab stop", () => {
  expect(tabs().map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
});

it("moves selection and focus with arrows, wrapping around", () => {
  tabs()[0].focus();
  key("ArrowRight");
  expect(tabs()[1].getAttribute("aria-selected")).toBe("true");
  expect(document.activeElement).toBe(tabs()[1]);
  key("End");
  expect(document.activeElement).toBe(tabs()[2]);
  key("ArrowRight");
  expect(tabs()[0].getAttribute("aria-selected")).toBe("true");
  key("ArrowLeft");
  expect(tabs()[2].getAttribute("aria-selected")).toBe("true");
  key("Home");
  expect(tabs()[0].getAttribute("aria-selected")).toBe("true");
});
