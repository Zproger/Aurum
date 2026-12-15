import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isUntypedPdf, previewKind, useLocalStatementDocument } from "./useLocalStatementDocument";

const pdfBytes = "%PDF-1.7\n%test\n";
type HookResult = ReturnType<typeof useLocalStatementDocument>;

let latest: HookResult;
function Probe() {
  latest = useLocalStatementDocument();
  return null;
}

async function settle() {
  // The signature check reads the file asynchronously.
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
}

describe("statement document preview kind", () => {
  let root: Root;
  let container: HTMLDivElement;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    let counter = 0;
    URL.createObjectURL = vi.fn(() => `blob:test-${(counter += 1)}`);
    URL.revokeObjectURL = vi.fn();
    container = document.createElement("div");
    root = createRoot(container);
    act(() => root.render(<Probe />));
  });
  afterEach(() => act(() => root.unmount()));

  it("trusts a reported PDF or image type", () => {
    expect(previewKind(new File([pdfBytes], "a.pdf", { type: "application/pdf" }))).toBe("pdf");
    expect(previewKind(new File(["x"], "a.png", { type: "image/png" }))).toBe("image");
    expect(previewKind(new File(["<svg/>"], "a.svg", { type: "image/svg+xml" }))).toBe("unsupported");
  });

  it("recognizes an untyped PDF by its signature only", async () => {
    expect(await isUntypedPdf(new File([pdfBytes], "statement", { type: "" }))).toBe(true);
    expect(await isUntypedPdf(new File([pdfBytes], "s.pdf", { type: "application/octet-stream" }))).toBe(true);
    expect(await isUntypedPdf(new File(["<html></html>"], "s.pdf", { type: "" }))).toBe(false);
    // A reported non-PDF type is never second-guessed.
    expect(await isUntypedPdf(new File([pdfBytes], "s.html", { type: "text/html" }))).toBe(false);
  });

  it("upgrades an untyped PDF to the PDF preview", async () => {
    act(() => latest.selectDocument(new File([pdfBytes], "statement.pdf", { type: "" })));
    expect(latest.document?.kind).toBe("unsupported");
    await settle();
    expect(latest.document?.kind).toBe("pdf");
    expect(latest.document?.fileName).toBe("statement.pdf");
  });

  it("keeps a newer selection when an older check finishes late", async () => {
    act(() => {
      latest.selectDocument(new File([pdfBytes], "old.pdf", { type: "" }));
      latest.selectDocument(new File(["x"], "new.png", { type: "image/png" }));
    });
    await settle();
    expect(latest.document?.fileName).toBe("new.png");
    expect(latest.document?.kind).toBe("image");
  });
});
