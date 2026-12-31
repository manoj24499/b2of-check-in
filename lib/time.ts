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

/** An instant as the venue's clock reads it, such as "2026-12-31T10:05:00+05:30". */
export function localIso(instant: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZoneName: "longOffset",
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)!.value;
  const offset = part("timeZoneName").replace("GMT", "") || "+00:00";
  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}:${part("second")}${offset}`;
}

export function clock(instant: Date | null): string {
  return instant ? instant.toLocaleTimeString("en-IN", { timeZone: TIMEZONE, hour: "numeric", minute: "2-digit" }) : "";
}

/** "28 Dec", for a date column (stored as midnight UTC). */
export function shortDay(date: Date): string {
  return date.toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });
}
