import type { RentalPeriod } from "@/types/board";

/**
 * RENTAL PRICING RULES — single source of truth for pricing page and booking.
 * Owner-confirmed flat rates: LKR 1,000/hour and LKR 5,000/day per board.
 * No board selection required online — our beach crew matches you with the right board on arrival.
 */
export const RENTAL_RATES: Record<RentalPeriod, number> = {
  hourly: 1000,
  daily: 5000,
};

export const periodConfig: Record<
  RentalPeriod,
  { label: string; unit: string; unitPlural: string; min: number; max: number; hours: number; rate: number }
> = {
  hourly: { label: "Hourly", unit: "hour", unitPlural: "hours", min: 1, max: 8, hours: 1, rate: RENTAL_RATES.hourly },
  daily: { label: "Full Day", unit: "day", unitPlural: "days", min: 1, max: 14, hours: 24, rate: RENTAL_RATES.daily },
};

export const MAX_QUANTITY = 6;
export const MAX_PARTICIPANTS = 6;

/** Highlights shown on the pricing and homepage rental cards */
export const packageHighlights: Record<RentalPeriod, string[]> = {
  hourly: [
    "LKR 1,000 per hour, per board",
    "Matched to your level on the beach",
    "Leash included (wax on hardboards)",
  ],
  daily: [
    "LKR 5,000 per day, per board",
    "Surf sunrise to sunset at your own pace",
    "Leash included (wax on hardboards)",
  ],
};

export const rentalConditions = [
  "Flat board rental rates: LKR 1,000 per hour or LKR 5,000 per day, per board, in Sri Lankan Rupees (LKR).",
  "No need to pick a board size online — our crew matches you with the best board for your level and that day's waves.",
  "Surf lessons: arriving at least 15 minutes before your scheduled lesson time is compulsory for check-in, board & rash vest fitting, and beach preparation.",
  "Availability and bookings are confirmed manually by Salty Waves via WhatsApp or email.",
  "Pay in cash on the beach (LKR, USD, EUR, INR & other major currencies accepted) — no online payment.",
  "Guests sign our short safety & rental agreement on-site before collecting a board or starting a surf lesson.",
  "Hourly rentals finish by closing time (6:30 PM); multi-day rental return times are confirmed on collection.",
];
