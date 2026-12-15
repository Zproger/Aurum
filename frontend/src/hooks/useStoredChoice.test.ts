import { beforeEach, describe, expect, it } from "vitest";
import { readStoredChoice } from "./useStoredChoice";

describe("readStoredChoice", () => {
  beforeEach(() => localStorage.clear());

  it("returns the remembered allowed value", () => {
    localStorage.setItem("test-only:range", "1y");
    expect(readStoredChoice("test-only:range", ["90d", "1y"], "90d")).toBe("1y");
  });

  it("falls back for missing or unknown values", () => {
    expect(readStoredChoice("test-only:range", ["90d", "1y"], "90d")).toBe("90d");
    localStorage.setItem("test-only:range", "10y");
    expect(readStoredChoice("test-only:range", ["90d", "1y"], "90d")).toBe("90d");
  });
});
