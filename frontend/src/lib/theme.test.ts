import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, SURFACE_0, THEMES, normalizeTheme } from "@/lib/theme";
import { themeTokens } from "@/lib/themeTokens.testutil";

describe("themes", () => {
  it("moves values saved before the CasaOS themes to the default", () => {
    for (const legacy of ["light", "dark", "system", null, "unknown"]) expect(normalizeTheme(legacy)).toBe(DEFAULT_THEME);
    for (const theme of THEMES) expect(normalizeTheme(theme)).toBe(theme);
  });

  it("keeps the browser chrome colour equal to each theme's page plane", () => {
    for (const theme of THEMES) expect(SURFACE_0[theme]).toBe(themeTokens(theme)["--surface-0"]);
  });

  it("keeps the pre-paint script in step with lib/theme.ts", () => {
    const script = readFileSync(resolve(process.cwd(), "public/theme-init.js"), "utf8");
    for (const theme of THEMES) expect(script).toContain(`${JSON.stringify(theme).replace(/^"(\w+)"$/, "$1")}: "${SURFACE_0[theme]}"`);
    expect(script).toContain(`: "${DEFAULT_THEME}"`);
  });
});
