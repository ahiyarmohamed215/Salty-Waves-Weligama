import type { RentalPeriod } from "./board";

export type EnquiryService = "rental" | "lesson";
export type ContactChannel = "whatsapp" | "email" | "both";

export interface LessonSession {
  id: string;
  slug: string;
  name: string;
  short: string;
  description: string;
  durationHours: number;
  /** LKR per person */
  pricePerPerson: number;
  groupSize: string;
  level: string;
  includes: string[];
  startTimes: string[];
  image?: string;
  placeholder: boolean;
}

export interface EnquiryData {
  service: EnquiryService;
  // Rental
  boardId?: string; // board id or "help-me-choose"
  quantity: number;
  period: RentalPeriod;
  duration: number;
  // Lesson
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
