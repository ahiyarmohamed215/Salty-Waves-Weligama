import { describe, expect, it } from "vitest";
import {
  addHours,
  collectionSlots,
  expectedLessonEnd,
  expectedReturn,
  isPast,
  nowInColombo,
  parseWall,
  withinOpeningHours,
} from "@/lib/datetime";

describe("Asia/Colombo datetime utilities", () => {
  // 2026-12-15 09:00 Asia/Colombo (UTC+05:30) = 2026-12-15T03:30:00Z
  const fixedNow = new Date("2026-12-15T03:30:00Z");

  it("converts UTC instant to Asia/Colombo wall clock", () => {
    expect(nowInColombo(fixedNow)).toEqual({ date: "2026-12-15", time: "09:00" });
  });

  it("rejects overflow calendar dates like 2026-02-31", () => {
    expect(parseWall("2026-02-31", "08:00")).toBeNull();
    expect(parseWall("2026-02-28", "08:00")).not.toBeNull();
    expect(parseWall("2026-13-01", "08:00")).toBeNull();
  });

  it("detects past dates and times relative to Asia/Colombo", () => {
    expect(isPast("2026-12-14", "17:00", fixedNow)).toBe(true);
    expect(isPast("2026-12-15", "08:59", fixedNow)).toBe(true);
    expect(isPast("2026-12-15", "09:00", fixedNow)).toBe(false);
    expect(isPast("2026-12-15", "10:00", fixedNow)).toBe(false);
    expect(isPast("2026-12-16", "07:00", fixedNow)).toBe(false);
  });

  it("computes hourly and daily expected returns including month/year rollover", () => {
    expect(expectedReturn("2026-12-15", "08:00", "hourly", 2)).toEqual({ date: "2026-12-15", time: "10:00" });
    expect(expectedReturn("2026-12-30", "09:00", "daily", 3)).toEqual({ date: "2027-01-02", time: "09:00" });
  });

  it("supports fractional hours for single lessons and multi-day surf packages", () => {
    expect(addHours("2026-12-15", "08:30", 1.5)).toEqual({ date: "2026-12-15", time: "10:00" });
    expect(expectedLessonEnd("2026-12-15", "09:00", 1, 1)).toEqual({ date: "2026-12-15", time: "10:00" });
    expect(expectedLessonEnd("2026-12-30", "09:00", 1.5, 3)).toEqual({ date: "2027-01-01", time: "10:30" });
    expect(expectedLessonEnd("2026-12-15", "09:00", 1.5, 7)).toEqual({ date: "2026-12-21", time: "10:30" });
  });

  it("validates opening hours (06:30–18:30) and flags hourly return after closing", () => {
    expect(withinOpeningHours("06:30")).toBe(true);
    expect(withinOpeningHours("18:30")).toBe(true);
    expect(withinOpeningHours("06:00")).toBe(false);
    expect(withinOpeningHours("19:00")).toBe(false);

    const late = expectedReturn("2026-12-15", "17:00", "hourly", 2);
    expect(late).toEqual({ date: "2026-12-15", time: "19:00" });
    expect(withinOpeningHours(late!.time)).toBe(false);
  });

  it("generates 30-min collection slots from opening to closing - 1h", () => {
    const slots = collectionSlots();
    expect(slots[0]).toBe("06:30");
    expect(slots[slots.length - 1]).toBe("17:30");
  });
});
