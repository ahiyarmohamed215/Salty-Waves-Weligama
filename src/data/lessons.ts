import type { LessonSession } from "@/types/booking";

/**
 * SURF LESSONS & MULTI-DAY PACKAGES — owner-confirmed offerings & LKR prices.
 */
export const LESSON_EARLY_ARRIVAL_MINUTES = 15;
export const LESSON_EARLY_ARRIVAL_NOTICE =
  "Compulsory: please arrive at least 15 minutes before your lesson time to prepare (check-in, board & rash vest fitting, and beach briefing).";

export const lessons: LessonSession[] = [
  // Single surf lessons
  {
    id: "LS-BEGIN",
    slug: "beginner-lesson",
    kind: "lesson",
    name: "Beginner Lesson",
    short: "Your first surf — sand theory, pop-up practice and gentle whitewater.",
    description:
      "A focused introduction for complete beginners. Start on the sand with ocean safety, paddling and pop-up technique, then ride Weligama's gentle whitewater.",
    durationHours: 1,
    pricePerPerson: 7000,
    groupSize: "Small group",
    level: "Complete beginner",
    includes: ["Softboard + leash", "Rash vest", "Beach theory & safety", "In-water coaching"],
    startTimes: ["07:00", "09:00", "15:00"],
    featured: true,
    image: "/images/home/lesson-beach.webp",
    placeholder: false,
  },
  {
    id: "LS-GROUP",
    slug: "group-lesson",
    kind: "lesson",
    name: "Group Lesson",
    short: "Learn together — fun shared surf lesson for friends, couples and families.",
    description:
      "A relaxed 1-hour shared surf lesson for friends, couples or fellow travellers. Everyone gets a suited board, a beach briefing and coached water time in Weligama Bay.",
    durationHours: 1,
    pricePerPerson: 7000,
    groupSize: "2–6 surfers",
    level: "Beginner",
    includes: ["Softboard + leash", "Rash vest", "Group beach briefing", "Coached water lesson"],
    startTimes: ["07:00", "09:00", "15:00"],
    placeholder: false,
  },
  {
    id: "LS-INTER",
    slug: "intermediate-lesson",
    kind: "lesson",
    name: "Intermediate Lesson",
    short: "Step up to unbroken green waves, positioning and smoother turns.",
    description:
      "A 1-hour coached surf lesson for surfers already popping up in whitewater who want to paddle out back, read sets, catch clean green faces and refine bottom and top turns.",
    durationHours: 1,
    pricePerPerson: 7000,
    groupSize: "Small group",
    level: "Intermediate",
    includes: ["Board matched to your level", "Rash vest", "Lineup & wave selection", "Green-wave & turn coaching"],
    startTimes: ["07:00", "08:30", "15:30"],
    placeholder: false,
  },
  {
    id: "LS-PRIVATE",
    slug: "private-lesson",
    kind: "lesson",
    name: "Private 1-to-1 Lesson",
    short: "One instructor, one surfer — tailored personal coaching at your pace.",
    description:
      "Dedicated 1-hour 1-to-1 coaching tailored entirely to your level, whether you are standing up for the first time or dialing in turns on green waves. Includes board choice from our fleet.",
    durationHours: 1,
    pricePerPerson: 8000,
    groupSize: "1-to-1",
    level: "All levels",
    includes: ["Any board from the fleet", "Rash vest", "Dedicated 1-to-1 instructor", "Personal wave & stance feedback"],
    startTimes: ["07:00", "08:30", "15:30"],
    placeholder: false,
  },

  // Multi-day surf packages
  {
    id: "PKG-3DAY",
    slug: "3-day-surf-package",
    kind: "package",
    name: "3-Day Surf Package",
    short: "3 daily 1-hour surf lessons + 1h free sun bed every day + fresh cool king coconut or water.",
    description:
      "Build real confidence across three consecutive days in Weligama Bay. Includes one 1-hour coached surf lesson per day with board and rash vest, 1 hour of free sun bed use each day (3 days), plus a complimentary fresh cool king coconut or water.",
    durationHours: 1,
    days: 3,
    pricePerPerson: 19000,
    groupSize: "Per person · 3 days",
    level: "All levels",
    includes: [
      "1-hour surf lesson per day (3 lessons total)",
      "Surfboard, leash & rash vest",
      "1 hour free sun bed each day (3 days)",
      "Free fresh cool king coconut or water (once per package)",
    ],
    startTimes: ["07:00", "09:00", "15:00"],
    placeholder: false,
  },
  {
    id: "PKG-5DAY",
    slug: "5-day-surf-package",
    kind: "package",
    name: "5-Day Surf Package",
    short: "5 daily 1-hour surf lessons + 1h free sun bed every day + fresh cool king coconut or water.",
    description:
      "Our sweet-spot surf progression week. Five daily 1-hour coached lessons tailored as you improve, 1 hour of free sun bed relaxation every day (5 days), plus a complimentary fresh cool king coconut or water.",
    durationHours: 1,
    days: 5,
    pricePerPerson: 30000,
    groupSize: "Per person · 5 days",
    level: "All levels",
    includes: [
      "1-hour surf lesson per day (5 lessons total)",
      "Surfboard, leash & rash vest",
      "1 hour free sun bed each day (5 days)",
      "Free fresh cool king coconut or water (once per package)",
    ],
    startTimes: ["07:00", "09:00", "15:00"],
    featured: true,
    placeholder: false,
  },
  {
    id: "PKG-7DAY",
    slug: "7-day-surf-package",
    kind: "package",
    name: "7-Day Surf Package",
    short: "7 daily 1-hour surf lessons + 1h free sun bed every day + fresh cool king coconut or water.",
    description:
      "A full week of daily 1-hour coaching on Weligama Bay to take you from first pop-ups to comfortable green-wave riding. Includes one 1-hour surf lesson per day, 1 hour free sun bed every day (7 days), plus a complimentary fresh cool king coconut or water.",
    durationHours: 1,
    days: 7,
    pricePerPerson: 43000,
    groupSize: "Per person · 7 days",
    level: "All levels",
    includes: [
      "1-hour surf lesson per day (7 lessons total)",
      "Surfboard, leash & rash vest",
      "1 hour free sun bed each day (7 days)",
      "Free fresh cool king coconut or water (once per package)",
    ],
    startTimes: ["07:00", "09:00", "15:00"],
    placeholder: false,
  },
];

export const singleLessons = lessons.filter((l) => l.kind === "lesson");
export const surfPackages = lessons.filter((l) => l.kind === "package");

export function getLessonById(id: string) {
  return lessons.find((l) => l.id === id);
}

export function getLessonBySlug(slug: string) {
  return lessons.find((l) => l.slug === slug);
}

export function formatLessonDuration(session: LessonSession): string {
  const hrs = session.durationHours === 1 ? "1-hour" : `${session.durationHours}-hour`;
  if (session.days && session.days > 1) {
    return `${session.days} days (${hrs} lesson/day)`;
  }
  return session.durationHours === 1 ? "1 hour" : `${session.durationHours} hours`;
}
