import { z } from "zod";
import { boards, HELP_ME_CHOOSE } from "@/data/boards";
import { getLessonById, lessons } from "@/data/lessons";
import { MAX_PARTICIPANTS, MAX_QUANTITY, periodConfig } from "@/data/pricing";
import { business } from "@/data/business";
import { addHours, expectedReturn, isPast, parseWall, withinOpeningHours } from "@/lib/datetime";

const validBoardIds = new Set<string>([HELP_ME_CHOOSE, ...boards.map((b) => b.id)]);
const validLessonIds = new Set<string>(lessons.map((l) => l.id));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Clean and check international WhatsApp number (8–15 digits, optional leading +, spaces/hyphens/parens allowed). */
export function isValidWhatsApp(raw: string): boolean {
  const trimmed = raw.trim();
  if (!/^\+?[\d\s\-()]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

export function createEnquirySchema(getNow: () => Date = () => new Date()) {
  return z
    .object({
      service: z.enum(["rental", "lesson"]),
      boardId: z.string().optional(),
      quantity: z.number().int().min(1, "Select at least 1 board").max(MAX_QUANTITY, `Maximum ${MAX_QUANTITY} boards per enquiry`),
      period: z.enum(["hourly", "daily", "weekly"]),
      duration: z.number().int().min(1, "Duration must be at least 1"),
      sessionId: z.string().optional(),
      participants: z
        .number()
        .int()
        .min(1, "Select at least 1 surfer")
        .max(MAX_PARTICIPANTS, `Maximum ${MAX_PARTICIPANTS} surfers per enquiry`),
      date: z.string().min(1, "Choose a collection date"),
      time: z.string().min(1, "Choose a start time"),
      name: z.string().trim().min(2, "Please enter your name").max(100, "Name is too long"),
      channel: z.enum(["whatsapp", "email", "both"]),
      email: z.string().trim().optional(),
      whatsapp: z.string().trim().optional(),
      notes: z.string().trim().max(500, "Keep notes under 500 characters").optional(),
      acceptTerms: z.boolean().refine((v) => v === true, {
        message: "Please confirm you have read the rental terms and privacy policy",
      }),
    })
    .superRefine((data, ctx) => {
      // Step 1 checks
      if (data.service === "rental") {
        if (!data.boardId || !validBoardIds.has(data.boardId)) {
          ctx.addIssue({
            code: "custom",
            path: ["boardId"],
            message: "Choose a board or select “Help me choose”",
          });
        }
        const cfg = periodConfig[data.period];
        if (data.duration < cfg.min || data.duration > cfg.max) {
          ctx.addIssue({
            code: "custom",
            path: ["duration"],
            message: `${cfg.label} rentals must be between ${cfg.min} and ${cfg.max} ${cfg.unitPlural}`,
          });
        }
      } else {
        if (!data.sessionId || !validLessonIds.has(data.sessionId)) {
          ctx.addIssue({
            code: "custom",
            path: ["sessionId"],
            message: "Choose a beach surf session",
          });
        }
      }

      // Step 2 checks (Asia/Colombo schedule)
      const parsed = parseWall(data.date, data.time);
      if (!parsed) {
        ctx.addIssue({
          code: "custom",
          path: ["date"],
          message: "Enter a valid date and time",
        });
      } else {
        if (isPast(data.date, data.time, getNow())) {
          ctx.addIssue({
            code: "custom",
            path: ["date"],
            message: "Date and time cannot be in the past (Sri Lanka time)",
          });
        }
        if (!withinOpeningHours(data.time)) {
          ctx.addIssue({
            code: "custom",
            path: ["time"],
            message: `Choose a time within opening hours (${business.hours.open}–${business.hours.close})`,
          });
        } else if (data.service === "rental" && data.period === "hourly") {
          const ret = expectedReturn(data.date, data.time, "hourly", data.duration);
          if (!ret || ret.date !== data.date || !withinOpeningHours(ret.time)) {
            ctx.addIssue({
              code: "custom",
              path: ["time"],
              message: `Hourly rentals must finish by closing time (${business.hours.close} Sri Lanka time)`,
            });
          }
        } else if (data.service === "lesson" && data.sessionId) {
          const session = getLessonById(data.sessionId);
          if (session) {
            const ret = addHours(data.date, data.time, session.durationHours);
            if (!ret || ret.date !== data.date || !withinOpeningHours(ret.time)) {
              ctx.addIssue({
                code: "custom",
                path: ["time"],
                message: `This session must finish by closing time (${business.hours.close} Sri Lanka time)`,
              });
            }
          }
        }
      }

      // Step 3 checks (conditional contact channel)
      const needsEmail = data.channel === "email" || data.channel === "both";
      const needsWhatsapp = data.channel === "whatsapp" || data.channel === "both";

      if (needsEmail) {
        if (!data.email) {
          ctx.addIssue({ code: "custom", path: ["email"], message: "Please enter your email address" });
        } else if (!EMAIL_RE.test(data.email)) {
          ctx.addIssue({ code: "custom", path: ["email"], message: "Please enter a valid email address" });
        }
      } else if (data.email && !EMAIL_RE.test(data.email)) {
        ctx.addIssue({ code: "custom", path: ["email"], message: "Please enter a valid email address" });
      }

      if (needsWhatsapp) {
        if (!data.whatsapp) {
          ctx.addIssue({
            code: "custom",
            path: ["whatsapp"],
            message: "Please enter your WhatsApp number with country code (e.g. +44 7700 900123)",
          });
        } else if (!isValidWhatsApp(data.whatsapp)) {
          ctx.addIssue({
            code: "custom",
            path: ["whatsapp"],
            message: "Enter a valid international number (8–15 digits, e.g. +44 7700 900123)",
          });
        }
      } else if (data.whatsapp && !isValidWhatsApp(data.whatsapp)) {
        ctx.addIssue({
          code: "custom",
          path: ["whatsapp"],
          message: "Enter a valid international number (8–15 digits)",
        });
      }
    });
}

export const enquirySchema = createEnquirySchema();
export type EnquiryFormValues = z.infer<typeof enquirySchema>;

export const STEP_FIELDS: Record<1 | 2 | 3, Array<keyof EnquiryFormValues>> = {
  1: ["service", "boardId", "quantity", "period", "duration", "sessionId", "participants"],
  2: ["date", "time"],
  3: ["name", "channel", "email", "whatsapp", "notes", "acceptTerms"],
};
