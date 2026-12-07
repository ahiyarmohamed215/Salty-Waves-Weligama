import type { RentalPeriod } from "@/types/board";
import { getBoardById, boards, HELP_ME_CHOOSE } from "@/data/boards";
import { getLessonById } from "@/data/lessons";
import { periodConfig } from "@/data/pricing";

const lkr = new Intl.NumberFormat("en-LK", { maximumFractionDigits: 0 });

/** "LKR 4,000" */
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
 * Rental estimate: duration × rate × quantity.
 * Rates are NEVER silently combined (e.g. 8 days is not converted into week + day).
 * "help-me-choose" uses the lowest rate in the fleet for an indicative "from" price.
 */
export function rentalEstimate(
  boardId: string | undefined,
  period: RentalPeriod,
  duration: number,
  quantity: number,
): { rate: number; total: number; isFromPrice: boolean } | null {
  if (!boardId || !isValidDuration(period, duration)) return null;
  if (!Number.isInteger(quantity) || quantity < 1) return null;

  let rate: number;
  let isFromPrice = false;
  if (boardId === HELP_ME_CHOOSE) {
    rate = Math.min(...boards.map((b) => b.rates[period]));
    isFromPrice = true;
  } else {
    const board = getBoardById(boardId);
    if (!board) return null;
    rate = board.rates[period];
  }
  return { rate, total: rate * duration * quantity, isFromPrice };
}

/** Lesson estimate: price per person × participants. */
export function lessonEstimate(
  sessionId: string | undefined,
  participants: number,
): { rate: number; total: number } | null {
  if (!sessionId) return null;
  const s = getLessonById(sessionId);
  if (!s || !Number.isInteger(participants) || participants < 1) return null;
  return { rate: s.pricePerPerson, total: s.pricePerPerson * participants };
}
