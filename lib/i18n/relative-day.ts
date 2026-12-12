import type { Locale } from "./catalog";

const DAY_MS = 86_400_000;
const SRI_LANKA_TIME_ZONE = "Asia/Colombo";

/** Calendar day (as a UTC midnight timestamp) of `date` in Sri Lanka time. */
function sriLankaDay(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: SRI_LANKA_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(date);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return Date.UTC(get("year"), get("month") - 1, get("day"));
}

/**
 * "Today", "Yesterday", "3 days ago" in the given locale for dates within the last
 * week; a medium date otherwise. Date-only values ("2026-12-10") are treated as that
 * calendar day; timestamps are converted to Sri Lanka time first.
 */
export function formatRelativeDay(value: string, locale: Locale, now: Date = new Date()): string {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const parsed = new Date(dateOnly ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(parsed.getTime())) return value;
  const day = dateOnly ? parsed.getTime() : sriLankaDay(parsed);
  const diffDays = Math.round((sriLankaDay(now) - day) / DAY_MS);
  if (diffDays >= 0 && diffDays <= 6) {
    const text = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-diffDays, "day");
    return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  }
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: dateOnly ? "UTC" : SRI_LANKA_TIME_ZONE }).format(parsed);
}
