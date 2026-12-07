import type { RentalPeriod } from "@/types/board";

/**
 * RENTAL PRICING RULES — single source of truth for catalogue, pricing page and booking.
 * ⚠️ PLACEHOLDER values. Confirm with the owner: rates, deposits, rental-day definition,
 * return time and rounding rules. No hidden discounts are applied anywhere.
 */
export const periodConfig: Record<
  RentalPeriod,
  { label: string; unit: string; unitPlural: string; min: number; max: number; hours: number }
> = {
  hourly: { label: "Hourly", unit: "hour", unitPlural: "hours", min: 1, max: 8, hours: 1 },
  daily: { label: "Daily", unit: "day", unitPlural: "days", min: 1, max: 6, hours: 24 },
  weekly: { label: "Weekly", unit: "week", unitPlural: "weeks", min: 1, max: 4, hours: 24 * 7 },
};

export const MAX_QUANTITY = 6;
export const MAX_PARTICIPANTS = 6;

/** Rates shown on the pricing page "packages" (from the cheapest board) */
export const packageHighlights: Record<RentalPeriod, string[]> = {
  hourly: ["Perfect for a quick session", "Try different boards", "Leash included"],
  daily: ["Surf sunrise to sunset", "Return by closing time", "Leash included"],
  weekly: ["Best value for longer stays", "Keep your board all week", "Free board swap (subject to stock)"],
};

export const rentalConditions = [
  "All prices are per board, in Sri Lankan Rupees (LKR).",
  "Availability and the final price are confirmed manually by Salty Waves.",
  "Payment is made in person at collection — no online payment is taken.",
  "A refundable deposit or passport/ID may be requested (to be confirmed by the owner).",
  "Daily rentals are returned by closing time on the final day (to be confirmed).",
  "Boards must be returned rinsed with fresh water. Damage or loss is assessed fairly on return.",
];
