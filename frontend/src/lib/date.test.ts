import { afterEach, describe, expect, it, vi } from "vitest";
import { localIsoDate } from "@/lib/date";
import { computeRange } from "@/lib/dateRange";

describe("localIsoDate", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("formats the local calendar date, not the UTC one", () => {
    // Local 00:30 on Jan 1 — in any zone east of UTC the UTC date is still Dec 31.
    const date = new Date(2026, 0, 1, 0, 30);
    expect(localIsoDate(date)).toBe("2026-01-01");
  });

  it("pads month and day", () => {
    expect(localIsoDate(new Date(2026, 2, 5, 23, 59))).toBe("2026-03-05");
  });

  it("defaults to now", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 15, 1, 0));
    expect(localIsoDate()).toBe("2026-12-15");
  });

  it("is used by computeRange for the current end date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 15, 1, 0));
    expect(computeRange("this_year")).toEqual({ startDate: "2026-01-01", endDate: "2026-12-15" });
    expect(computeRange("5y")).toEqual({ startDate: "2021-12-01", endDate: "2026-12-15" });
  });
});
