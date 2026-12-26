import type { RentalPeriod } from "./board";

export type EnquiryService = "rental" | "lesson";
export type ContactChannel = "whatsapp" | "email" | "both";
export type LessonKind = "lesson" | "package";

export interface LessonSession {
  id: string;
  slug: string;
  kind: LessonKind;
  name: string;
  short: string;
  description: string;
  /** Hours per surf lesson session */
  durationHours: number;
  /** Number of days for multi-day packages (omit or 1 for single lessons) */
  days?: number;
  /** LKR per person */
  pricePerPerson: number;
  groupSize: string;
  level: string;
  includes: string[];
  startTimes: string[];
  featured?: boolean;
  image?: string;
  placeholder: boolean;
}

export interface EnquiryData {
  service: EnquiryService;
  // Rental (flat rates — no board model selection needed; crew fits you on the beach)
  quantity: number;
  period: RentalPeriod;
  duration: number;
  // Lesson or multi-day package
  sessionId?: string;
  participants: number;
  // Schedule
  date: string; // YYYY-MM-DD (Asia/Colombo)
  time: string; // HH:mm (Asia/Colombo)
  // Customer
  name: string;
  channel: ContactChannel;
  email?: string;
  whatsapp?: string;
  notes?: string;
  acceptTerms: boolean;
}
