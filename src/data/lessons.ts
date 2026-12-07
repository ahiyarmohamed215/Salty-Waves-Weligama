import type { LessonSession } from "@/types/booking";

/**
 * BEACH SURF SESSIONS — ⚠️ PLACEHOLDER.
 * The SRS lists Salty Waves as rental-first. Only publish these once the owner
 * confirms the sessions are offered (or delivered by referred independent,
 * qualified instructors) and approves the prices.
 */
export const lessons: LessonSession[] = [
  {
    id: "LS-BEGIN",
    slug: "beginner-beach-session",
    name: "First Wave Session",
    short: "Your very first surf — on the sand, then in the whitewater.",
    description:
      "A relaxed 2-hour introduction for complete beginners. Start on the beach with safety, paddling and pop-up practice, then head into gentle whitewater with a coach close by.",
    durationHours: 2,
    pricePerPerson: 6000,
    groupSize: "Max 4 per coach",
    level: "Complete beginner",
    includes: ["Softboard + leash", "Rash vest", "Beach theory & safety", "In-water coaching"],
    startTimes: ["07:00", "09:00", "15:00"],
    image: "/images/home/lesson-beach.webp",
    placeholder: true,
  },
  {
    id: "LS-PRIVATE",
    slug: "private-coaching",
    name: "Private 1:1 Coaching",
    short: "One coach, one surfer — the fastest way to progress.",
    description:
      "Personal coaching tailored to your level, from catching your first green wave to improving your bottom turn. Includes board choice from the fleet.",
    durationHours: 1.5,
    pricePerPerson: 9000,
    groupSize: "1 surfer",
    level: "All levels",
    includes: ["Any rental board", "Personal coach", "Wave selection tips", "Progress feedback"],
    startTimes: ["07:00", "08:30", "15:30"],
    placeholder: true,
  },
  {
    id: "LS-GROUP",
    slug: "friends-group-session",
    name: "Friends & Family Session",
    short: "Learn together — great for couples, families and groups.",
    description:
      "A fun shared session for 2–6 people. Everyone gets a softboard, a quick beach briefing and coached time in the waves — memories guaranteed.",
    durationHours: 2,
    pricePerPerson: 5000,
    groupSize: "2–6 people",
    level: "Beginner",
    includes: ["Softboard + leash", "Group beach briefing", "In-water coaching", "Photos on request"],
    startTimes: ["07:00", "09:00", "15:00"],
    placeholder: true,
  },
  {
    id: "LS-3DAY",
    slug: "three-day-starter-pack",
    name: "3-Day Starter Pack",
    short: "Three coached sessions plus free board time between them.",
    description:
      "Three 2-hour coached sessions over three days, with a softboard to keep practising between sessions. The best value way to really learn to surf in Weligama.",
    durationHours: 2,
    pricePerPerson: 16000,
    groupSize: "Max 4 per coach",
    level: "Beginner",
    includes: ["3 × 2h coached sessions", "Softboard for 3 days", "Rash vest", "Video tips (on request)"],
    startTimes: ["07:00", "09:00", "15:00"],
    placeholder: true,
  },
];

export function getLessonById(id: string) {
  return lessons.find((l) => l.id === id);
}
export function getLessonBySlug(slug: string) {
  return lessons.find((l) => l.slug === slug);
}
