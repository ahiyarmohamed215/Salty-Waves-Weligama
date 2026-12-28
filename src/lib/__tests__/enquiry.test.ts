import { describe, expect, it } from "vitest";
import { buildEmailParams, buildEnquiryMessage, generateReference } from "@/lib/enquiry";
import { createEnquirySchema } from "@/lib/validation";
import { whatsappLink } from "@/lib/whatsapp";
import type { EnquiryData } from "@/types/booking";

const sampleRental: EnquiryData = {
  service: "rental",
  quantity: 2,
  period: "hourly",
  duration: 2,
  sessionId: "LS-BEGIN",
  participants: 1,
  date: "2026-12-15",
  time: "08:00",
  name: "Alex Taylor",
  channel: "both",
  whatsapp: "+44 7700 900123",
  email: "alex@example.com",
  notes: "Need a medium rash vest if available",
  acceptTerms: true,
};

describe("enquiry formatting & validation", () => {
  it("generates a reference in SW-YYMMDD-XXXX format using unambiguous chars", () => {
    const ref = generateReference(new Date("2026-12-15T03:30:00Z"));
    expect(ref).toMatch(/^SW-261215-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/);
  });

  it("formats flat board rental enquiry and round-trips through WhatsApp URL encoding", () => {
    const ref = "SW-261215-K7Q2";
    const msg = buildEnquiryMessage(sampleRental, ref);
    expect(msg).toContain("*SALTY WAVES WELIGAMA*");
    expect(msg).toContain(`Ref: \`${ref}\``);
    expect(msg).toContain("• Type: Surfboard Rental (Hourly)");
    expect(msg).toContain("• Boards: 2 boards");
    expect(msg).toContain("• Duration: 2 hours");
    expect(msg).toContain("*LKR 4,000*");
    expect(msg).toContain("Sri Lanka time");
    expect(msg).toContain("Awaiting confirmation");

    const url = new URL(whatsappLink(msg));
    expect(url.hostname).toBe("wa.me");
    expect(url.searchParams.get("text")).toBe(msg);

    const emailParams = buildEmailParams(sampleRental, ref);
    expect(emailParams.reference).toBe(ref);
    expect(emailParams.full_message).toBe(msg);
  });

  it("formats daily board rental enquiries", () => {
    const msg = buildEnquiryMessage(
      { ...sampleRental, period: "daily", duration: 3, quantity: 1 },
      "SW-261215-DAY3",
    );
    expect(msg).toContain("• Type: Surfboard Rental (Daily)");
    expect(msg).toContain("• Boards: 1 board");
    expect(msg).toContain("• Duration: 3 days");
    expect(msg).toContain("*LKR 15,000*");
  });

  it("formats single surf lesson enquiries without lesson hour durations and includes compulsory early arrival", () => {
    const msg = buildEnquiryMessage(
      { ...sampleRental, service: "lesson", sessionId: "LS-BEGIN", participants: 2, notes: "" },
      "SW-261215-ABCD",
    );
    expect(msg).toContain("• Type: Surf Lesson");
    expect(msg).toContain("• Lesson: Beginner Lesson");
    expect(msg).toContain("• Surfers: 2 surfers");
    expect(msg).toContain("15 minutes before lesson time");
    expect(msg).not.toContain("1 hour");
    expect(msg).toContain("*LKR 14,000*");
    expect(msg).toContain("• Notes: None");
  });

  it("formats multi-day surf package enquiries with perks", () => {
    const msg = buildEnquiryMessage(
      { ...sampleRental, service: "lesson", sessionId: "PKG-3DAY", participants: 1, notes: "" },
      "SW-261215-PACK",
    );
    expect(msg).toContain("• Type: Multi-Day Surf Package");
    expect(msg).toContain("• Package: 3-Day Surf Package");
    expect(msg).toContain("• Duration: 3 days (1 lesson/day)");
    expect(msg).toContain("fresh cool king coconut or water".toLowerCase().replace("fresh", "Fresh"));
    expect(msg).toContain("*LKR 19,000*");
  });

  it("rejects past date, hourly return past closing, and missing terms", () => {
    const schema = createEnquirySchema(() => new Date("2026-12-15T04:00:00Z")); // 09:30 Colombo
    expect(schema.safeParse(sampleRental).success).toBe(false); // 08:00 is past

    const lateHourly = { ...sampleRental, date: "2026-12-16", time: "17:00", duration: 2 };
    expect(schema.safeParse(lateHourly).success).toBe(false); // ends 19:00 > 18:30

    const noTerms = { ...sampleRental, date: "2026-12-16", acceptTerms: false };
    expect(schema.safeParse(noTerms).success).toBe(false);

    const valid = { ...sampleRental, date: "2026-12-16", time: "10:00" };
    expect(schema.safeParse(valid).success).toBe(true);
  });
});
