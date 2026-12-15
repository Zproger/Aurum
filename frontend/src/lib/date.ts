/** Calendar date ("YYYY-MM-DD") of `date` in the user's own time zone.
 *
 * `date.toISOString().slice(0, 10)` gives the UTC date instead, which is
 * yesterday for anyone east of UTC between local midnight and the UTC
 * midnight (00:00–05:00 in UTC+5) — so "today" defaults in forms, file
 * names and date ranges must go through this helper. */
export function localIsoDate(date: Date = new Date()): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
