import { useSyncExternalStore } from "react";

// The three appearances of the CasaOS dashboard Aurum runs beside (see
// index.css). All are dark; there is no light or "system" theme any more.
export const THEMES = ["graphite", "mono-pro", "vibrancy"] as const;
export type Theme = (typeof THEMES)[number];
export const DEFAULT_THEME: Theme = "graphite";

const STORAGE_KEY = "aurum:theme";
// Kept in sync by hand with index.css's --surface-0 per theme — the same
// table public/theme-init.js uses before React loads (a test checks both).
export const SURFACE_0: Record<Theme, string> = {
  graphite: "#0e0e10",
  "mono-pro": "#000000",
  vibrancy: "#3b3733",
};

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value);
}

/** A saved value from before the CasaOS themes ("light", "dark", "system")
 * or anything unknown falls back to the default theme. */
export function normalizeTheme(value: string | null): Theme {
  return isTheme(value) ? value : DEFAULT_THEME;
}

function readInitialTheme(): Theme {
  return normalizeTheme(localStorage.getItem(STORAGE_KEY));
}

/** Mirrors what public/theme-init.js does on first load — called again on
 * every setTheme() so a switch takes effect immediately. */
function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", SURFACE_0[theme]);
}

let currentTheme: Theme = readInitialTheme();
const listeners = new Set<() => void>();

export function getTheme(): Theme {
  return currentTheme;
}

export function setTheme(theme: Theme): void {
  if (theme === currentTheme) return;
  currentTheme = theme;
  localStorage.setItem(STORAGE_KEY, theme);
  applyTheme(theme);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, () => currentTheme);
  return { theme, setTheme };
}
