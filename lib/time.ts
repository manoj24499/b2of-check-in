import { TIMEZONE } from "@/lib/config";

/** "YYYY-MM-DD" of an instant in the venue's time zone. */
export function dayKey(instant: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(instant);
}

/** A "YYYY-MM-DD" day as stored in a date column, or null if it isn't one. */
export function dayValue(key: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const date = new Date(`${key}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export const today = () => dayValue(dayKey())!;

export function clock(instant: Date | null): string {
  return instant ? instant.toLocaleTimeString("en-IN", { timeZone: TIMEZONE, hour: "numeric", minute: "2-digit" }) : "";
}

/** "28 Dec", for a date column (stored as midnight UTC). */
export function shortDay(date: Date): string {
  return date.toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });
}
