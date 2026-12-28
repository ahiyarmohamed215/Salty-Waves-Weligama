import { describe, expect, it } from "vitest";
import { buildReceiptModel } from "@/lib/receipt";
import type { EnquiryData } from "@/types/booking";

const baseRental: EnquiryData = {
  service: "rental",
  quantity: 2,
  period: "daily",
  duration: 3,
  participants: 1,
  date: "2026-12-27",
  time: "08:00",
  name: "Alex Taylor",
  channel: "whatsapp",
  whatsapp: "+44 7700 900123",
  email: "alex@example.com",
  notes: "Two softboards please",
  acceptTerms: true,
};

describe("buildReceiptModel", () => {
  it("builds a complete rental receipt with expected return, total and single WhatsApp", () => {
    const model = buildReceiptModel(baseRental, "SW-261227-K7Q2");
    expect(model.filename).toBe("salty-waves-enquiry-sw-261227-k7q2.png");
    expect(model.serviceLabel).toBe("Surfboard Rental");
    expect(model.estimateText).toContain("30,000");
    expect(model.rows.some((r) => r.label === "Expected Return")).toBe(true);
    expect(model.rows.some((r) => r.label === "Special Requests" && r.value === "Two softboards please")).toBe(true);
    expect(model.footerLine2).toContain("+94 74 150 7736");
    expect(model.footerLine2).not.toContain("077 2834");
  });

  it("omits lesson hour durations for single surf lessons", () => {
    const lessonData: EnquiryData = {
      ...baseRental,
      service: "lesson",
      sessionId: "LS-BEGIN",
      participants: 2,
      notes: "",
    };
    const model = buildReceiptModel(lessonData, "SW-261227-M4P9");
    expect(model.serviceLabel).toBe("Surf Lesson");
    expect(model.subheadline).toBe("2 surfers");
    expect(model.rows.some((r) => r.label === "Arrival (Compulsory)" && r.value.includes("15 minutes"))).toBe(true);
    const joined = [model.headline, model.subheadline, ...model.rows.map((r) => `${r.label} ${r.value}`)].join(" ");
    expect(joined.toLowerCase()).not.toContain("hour");
    expect(joined.toLowerCase()).not.toContain("1.5h");
  });

  it("includes multi-day package perks for 3/5/7-day surf packages", () => {
    const pkgData: EnquiryData = {
      ...baseRental,
      service: "lesson",
      sessionId: "PKG-5DAY",
      participants: 1,
    };
    const model = buildReceiptModel(pkgData, "SW-261227-P5D1");
    expect(model.serviceLabel).toBe("Multi-Day Surf Package");
    expect(model.estimateText).toContain("30,000");
    const perksRow = model.rows.find((r) => r.label === "Package Includes");
    expect(perksRow?.value).toContain("sun bed");
    expect(perksRow?.value).toContain("king coconut");
  });
});
