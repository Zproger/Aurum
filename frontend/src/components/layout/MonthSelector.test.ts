import { describe, expect, it } from "vitest";
import { chooseMonthLayout } from "./MonthSelector";

describe("chooseMonthLayout", () => {
  it("lets the CSS breakpoint decide until both widths are measured", () => {
    expect(chooseMonthLayout(null, 770)).toBeNull();
    expect(chooseMonthLayout(648, null)).toBeNull();
  });

  it("goes compact as soon as twelve months do not fit the space it gets", () => {
    // ~800px window: the dashboard leaves the selector ~470–650px.
    expect(chooseMonthLayout(648, 770)).toBe("compact");
    expect(chooseMonthLayout(473, 770)).toBe("compact");
  });

  it("shows all months when they fit", () => {
    expect(chooseMonthLayout(900, 770)).toBe("pills");
    expect(chooseMonthLayout(770, 770)).toBe("pills");
  });
});
