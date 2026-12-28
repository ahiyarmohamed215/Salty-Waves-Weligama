import type { RentalPeriod } from "@/types/board";
import { getLessonById } from "@/data/lessons";
import { periodConfig, RENTAL_RATES } from "@/data/pricing";

const lkr = new Intl.NumberFormat("en-LK", { maximumFractionDigits: 0 });

/** "LKR 5,000" */
export function formatLKR(amount: number): string {
  return `LKR ${lkr.format(Math.round(amount))}`;
}

/** Duration label, e.g. "2 hours", "1 day" */
export function durationLabel(period: RentalPeriod, duration: number): string {
  const cfg = periodConfig[period];
  return `${duration} ${duration === 1 ? cfg.unit : cfg.unitPlural}`;
}

export function isValidDuration(period: RentalPeriod, duration: number): boolean {
  const cfg = periodConfig[period];
  return Number.isInteger(duration) && duration >= cfg.min && duration <= cfg.max;
}

/**
 * Flat-rate rental estimate: duration × rate × quantity.
 * Hourly: LKR 1,000/hr · Daily: LKR 5,000/day.
 * Rates are never silently converted between hourly and daily.
 */
export function rentalEstimate(
  period: RentalPeriod,
  duration: number,
  quantity: number,
): { rate: number; total: number } | null {
  if (!isValidDuration(period, duration)) return null;
  if (!Number.isInteger(quantity) || quantity < 1) return null;

  const rate = RENTAL_RATES[period];
  return { rate, total: rate * duration * quantity };
}

/** Lesson or multi-day package estimate: price per person × participants. */
export function lessonEstimate(
  sessionId: string | undefined,
  participants: number,
): { rate: number; total: number } | null {
  if (!sessionId) return null;
  const s = getLessonById(sessionId);
  if (!s || !Number.isInteger(participants) || participants < 1) return null;
  return { rate: s.pricePerPerson, total: s.pricePerPerson * participants };
}
