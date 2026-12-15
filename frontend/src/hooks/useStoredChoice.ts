import { useState } from "react";

/** Reads a remembered choice, accepting only one of `allowed` (anything else
 * — older builds, hand edits, blocked storage — falls back to `initial`). */
export function readStoredChoice<T extends string>(key: string, allowed: readonly T[], initial: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored !== null && (allowed as readonly string[]).includes(stored) ? (stored as T) : initial;
  } catch {
    return initial;
  }
}

/** A string choice (period, view) remembered per browser between visits. */
export function useStoredChoice<T extends string>(key: string, allowed: readonly T[], initial: T) {
  const [value, setValue] = useState<T>(() => readStoredChoice(key, allowed, initial));
  const update = (next: T) => {
    setValue(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // storage unavailable — the choice just lasts for this visit
    }
  };
  return [value, update] as const;
}
