import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Theme } from "@/lib/theme";

// Vitest runs from frontend/ (jsdom gives import.meta.url an http: scheme).
export const indexCss = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");

function declarations(block: string): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const match of block.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/gi)) tokens[match[1]] = match[2].trim();
  return tokens;
}

function blockAfter(selector: string): string {
  const start = indexCss.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`missing ${selector}`);
  return indexCss.slice(start, indexCss.indexOf("\n}", start));
}

/** Each theme's resolved tokens: graphite is the :root base, the other two
 * override it on :root[data-theme="…"]. */
export function themeTokens(theme: Theme): Record<string, string> {
  const base = declarations(blockAfter(":root"));
  if (theme === "graphite") return base;
  return { ...base, ...declarations(blockAfter(`:root[data-theme="${theme}"]`)) };
}
