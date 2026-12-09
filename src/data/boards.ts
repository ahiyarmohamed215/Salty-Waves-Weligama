import type { Board, BoardCategory, SkillLevel } from "@/types/board";

/**
 * BOARD INVENTORY — ⚠️ ILLUSTRATIVE PLACEHOLDER STOCK & RATES.
 * Replace with the owner-approved inventory and rate sheet before launch.
 * Every board marked `placeholder: true` shows a "rates to be confirmed" notice.
 */
export const boards: Board[] = [
  {
    id: "SW-SOFT-80",
    slug: "softboard-8ft",
    name: "Foamie 8'0\"",
    category: "softboard",
    brand: "Salty Waves Fleet",
    lengthFt: 8,
    lengthLabel: "8'0\"",
    volumeL: 70,
    material: "Soft-top foam, HDPE slick bottom",
    skill: ["beginner"],
    tagline: "The friendliest board on the beach.",
    description:
      "Our go-to first board. Loads of volume and a soft deck make paddling easy, catching whitewash simple and wipeouts painless — perfect for your first days in Weligama.",
    highlights: ["Very stable", "Soft, safe deck", "Ideal for lessons"],
    rates: { hourly: 1000, daily: 3500, weekly: 15000 },
    inclusions: ["Leash"],
    image: "/images/boards/softboard-8ft.webp",
    art: { deck: "#33535A", rail: "#EDE7DC", stripe: "#C96A3F" },
    placeholder: true,
  },
  {
    id: "SW-SOFT-90",
    slug: "softboard-9ft",
    name: "Big Foamie 9'0\"",
    category: "softboard",
    brand: "Salty Waves Fleet",
    lengthFt: 9,
    lengthLabel: "9'0\"",
    volumeL: 85,
    material: "Soft-top foam, HDPE slick bottom",
    skill: ["beginner"],
    tagline: "Maximum float for bigger riders.",
    description:
      "Extra length and float for taller or heavier surfers and complete beginners who want the most stable platform possible.",
    highlights: ["Extra volume", "Super easy paddling", "Great for heavier riders"],
    rates: { hourly: 1000, daily: 3500, weekly: 15000 },
    inclusions: ["Leash"],
    art: { deck: "#EDE7DC", rail: "#111417", stripe: "#33535A" },
    placeholder: true,
  },
  {
    id: "SW-MID-72",
    slug: "midlength-7ft2",
    name: "Cruiser Mid 7'2\"",
    category: "midlength",
    brand: "Salty Waves Fleet",
    lengthFt: 7.2,
    lengthLabel: "7'2\"",
    volumeL: 52,
    material: "Epoxy / EPS",
    skill: ["beginner", "intermediate"],
    tagline: "The step up from foam.",
    description:
      "A forgiving mid-length for surfers ready to leave the foamie behind. Easy to paddle, smooth to turn, and made for Weligama's mellow peelers.",
    highlights: ["Progression board", "Smooth turns", "Easy wave count"],
    rates: { hourly: 1200, daily: 4000, weekly: 18000 },
    inclusions: ["Leash", "Wax"],
    image: "/images/boards/midlength-7ft2.webp",
    art: { deck: "#F6F1E6", rail: "#C96A3F", stripe: "#111417" },
    placeholder: true,
  },
  {
    id: "SW-LONG-92",
    slug: "longboard-9ft2",
    name: "Classic Log 9'2\"",
    category: "longboard",
    brand: "Salty Waves Fleet",
    lengthFt: 9.2,
    lengthLabel: "9'2\"",
    volumeL: 75,
    material: "Epoxy / EPS",
    skill: ["intermediate", "advanced"],
    tagline: "Glide, trim and walk the board.",
    description:
      "A classic noserider for long, graceful rides. Weligama's point and beach breaks are made for logging on small, clean days.",
    highlights: ["Noseriding", "Long glides", "Small-wave magic"],
    rates: { hourly: 1500, daily: 4500, weekly: 20000 },
    inclusions: ["Leash", "Wax"],
    art: { deck: "#E8DEC9", rail: "#111417", stripe: "#C96A3F" },
    placeholder: true,
  },
  {
    id: "SW-FISH-58",
    slug: "fish-5ft8",
    name: "Twin Fish 5'8\"",
    category: "fish",
    brand: "Salty Waves Fleet",
    lengthFt: 5.8,
    lengthLabel: "5'8\"",
    volumeL: 34,
    material: "PU / Polyester",
    skill: ["intermediate", "advanced"],
    tagline: "Fast, loose and fun in small surf.",
    description:
      "A wide, flat twin-fin that generates speed out of nowhere. A great choice for intermediate surfers who want maximum fun on smaller days.",
    highlights: ["Twin fin speed", "Small-wave weapon", "Playful feel"],
    rates: { hourly: 1500, daily: 4500, weekly: 20000 },
    inclusions: ["Leash", "Wax"],
    art: { deck: "#C96A3F", rail: "#FAF8F4", stripe: "#111417" },
    placeholder: true,
  },
  {
    id: "SW-SHORT-60",
    slug: "shortboard-6ft",
    name: "Performance 6'0\"",
    category: "shortboard",
    brand: "Salty Waves Fleet",
    lengthFt: 6,
    lengthLabel: "6'0\"",
    volumeL: 30,
    material: "PU / Polyester",
    skill: ["advanced"],
    tagline: "For experienced surfers chasing turns.",
    description:
      "A responsive thruster for experienced surfers. Ideal for the punchier reef and point breaks along the south coast.",
    highlights: ["Thruster setup", "Responsive", "Reef & point ready"],
    rates: { hourly: 1500, daily: 5000, weekly: 22000 },
    inclusions: ["Leash", "Wax"],
    art: { deck: "#FFFFFF", rail: "#111417", stripe: "#C96A3F" },
    placeholder: true,
  },
];

export const HELP_ME_CHOOSE = "help-me-choose";

export const categoryLabels: Record<BoardCategory, string> = {
  softboard: "Softboard",
  midlength: "Mid-length",
  longboard: "Longboard",
  fish: "Fish",
  shortboard: "Shortboard",
};

export const categoryBlurbs: Record<BoardCategory, string> = {
  softboard: "Soft, stable and safe — the best way to start.",
  midlength: "The perfect step up as your skills grow.",
  longboard: "Classic glide and style on small, clean waves.",
  fish: "Wide, fast and loose for playful small-wave sessions.",
  shortboard: "Responsive performance for experienced surfers.",
};

export const skillLabels: Record<SkillLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export function getBoardBySlug(slug: string) {
  return boards.find((b) => b.slug === slug);
}

export function getBoardById(id: string) {
  return boards.find((b) => b.id === id);
}

/** Only categories that actually exist in stock */
export function stockedCategories(): BoardCategory[] {
  return Array.from(new Set(boards.map((b) => b.category)));
}

export function minRate(period: "hourly" | "daily" | "weekly") {
  return Math.min(...boards.map((b) => b.rates[period]));
}
