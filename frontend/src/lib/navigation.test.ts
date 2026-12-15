import { describe, expect, it } from "vitest";
import { NAV_ITEMS, activeNavItem, documentTitle, visibleNavItems } from "@/lib/navigation";
import { setLanguage } from "@/lib/i18n";

describe("primary navigation", () => {
  it("makes the help guide discoverable from the main navigation", () => {
    expect(NAV_ITEMS.some((item) => item.to === "/help" && item.labelKey === "nav.help")).toBe(true);
  });

  it("shows the administration page only to installation administrators", () => {
    expect(visibleNavItems(false).some((item) => item.to === "/admin")).toBe(false);
    expect(visibleNavItems(true).some((item) => item.to === "/admin")).toBe(true);
  });
});

describe("section titles", () => {
  it("maps nested paths to their section, not to look-alike prefixes", () => {
    expect(activeNavItem("/")?.labelKey).toBe("nav.dashboard");
    expect(activeNavItem("/transactions/import")?.labelKey).toBe("nav.transactions");
    expect(activeNavItem("/roi")?.labelKey).toBe("nav.roi");
    expect(activeNavItem("/unknown")).toBeUndefined();
  });

  it("builds the document title from the section", () => {
    expect(documentTitle("Транзакции")).toBe("Транзакции — Aurum");
    expect(documentTitle(null)).toBe("Aurum");
  });
});

describe("document language", () => {
  it("follows the in-app language", () => {
    setLanguage("en");
    expect(document.documentElement.lang).toBe("en");
    setLanguage("ru");
    expect(document.documentElement.lang).toBe("ru");
  });
});
