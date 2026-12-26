/**
 * Timezone-aware helpers for Asia/Colombo (UTC+05:30, no DST).
 *
 * Wall-clock values (YYYY-MM-DD + HH:mm) are represented internally as a Date whose
 * UTC fields equal the Colombo wall-clock fields. This keeps arithmetic independent of
 * the visitor's own device timezone.
 */
import type { RentalPeriod } from "@/types/board";
import { business } from "@/data/business";

export const TZ = business.timezone; // "Asia/Colombo"

export interface WallClock {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Current wall-clock time in Asia/Colombo. */
export function nowInColombo(now: Date = new Date()): WallClock {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}

export function parseWall(date: string, time: string): Date | null {
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const tm = /^(\d{2}):(\d{2})$/.exec(time);
  if (!dm || !tm) return null;
  const [y, mo, d] = [Number(dm[1]), Number(dm[2]), Number(dm[3])];
  const [h, mi] = [Number(tm[1]), Number(tm[2])];
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, h, mi));
  // Reject overflow like 2026-02-31
  if (dt.getUTCDate() !== d || dt.getUTCMonth() !== mo - 1) return null;
  return dt;
}

export function toWall(dt: Date): WallClock {
  return {
    date: `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`,
    time: `${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())}`,
  };
}

/** Is the given Colombo wall-clock moment strictly in the past? */
export function isPast(date: string, time: string, now: Date = new Date()): boolean {
  const target = parseWall(date, time);
  const n = nowInColombo(now);
  const current = parseWall(n.date, n.time);
  if (!target || !current) return true;
  return target.getTime() < current.getTime();
}

/** Expected return time for a rental (hourly or daily). */
export function expectedReturn(
  date: string,
  time: string,
  period: RentalPeriod,
  duration: number,
): WallClock | null {
  const start = parseWall(date, time);
  if (!start) return null;
  const end = new Date(start);
  if (period === "hourly") end.setUTCHours(end.getUTCHours() + duration);
  else end.setUTCDate(end.getUTCDate() + duration);
  return toWall(end);
}

/** Return time for a lesson / session of N hours (supports fractions like 1.5). */
export function addHours(date: string, time: string, hours: number): WallClock | null {
  const start = parseWall(date, time);
  if (!start) return null;
  return toWall(new Date(start.getTime() + hours * 3600_000));
}

/** Expected finish date & time for a single lesson or multi-day surf package. */
export function expectedLessonEnd(
  date: string,
  time: string,
  durationHours: number,
  days = 1,
): WallClock | null {
  const start = parseWall(date, time);
  if (!start) return null;
  const end = new Date(start);
  if (days > 1) end.setUTCDate(end.getUTCDate() + (days - 1));
  return toWall(new Date(end.getTime() + durationHours * 3600_000));
}

export function minutesOf(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Collection slots between opening and (closing - 1h), every 30 minutes. */
export function collectionSlots(open = business.hours.open, close = business.hours.close): string[] {
  const out: string[] = [];
  for (let m = minutesOf(open); m <= minutesOf(close) - 60; m += 30) {
    out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  }
  return out;
}

/** Is a wall-clock time within opening hours (inclusive of closing time)? */
export function withinOpeningHours(time: string): boolean {
  const m = minutesOf(time);
  return m >= minutesOf(business.hours.open) && m <= minutesOf(business.hours.close);
}

/** "Tue, 15 Dec 2026, 08:00" — formatted without relying on the device timezone. */
export function formatWall(w: WallClock | null): string {
  if (!w) return "—";
  const dt = parseWall(w.date, w.time);
  if (!dt) return "—";
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
  return `${date}, ${w.time}`;
}
