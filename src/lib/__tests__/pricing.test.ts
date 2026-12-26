import { describe, expect, it } from "vitest";
import { durationLabel, formatLKR, isValidDuration, lessonEstimate, rentalEstimate } from "@/lib/pricing";

describe("pricing calculations", () => {
  it("computes flat hourly and daily board rental rates", () => {
    expect(rentalEstimate("hourly", 1, 1)).toEqual({ rate: 1000, total: 1000 });
    expect(rentalEstimate("daily", 1, 1)).toEqual({ rate: 4000, total: 4000 });

    const est = rentalEstimate("hourly", 2, 2);
    expect(est).toEqual({ rate: 1000, total: 4000 });
    expect(formatLKR(est!.total)).toBe("LKR 4,000");
  });

  it("computes multi-day daily rental rates cleanly without silent tier conversions", () => {
    expect(rentalEstimate("daily", 3, 1)).toEqual({ rate: 4000, total: 12000 });
    expect(rentalEstimate("daily", 7, 1)).toEqual({ rate: 4000, total: 28000 });
    expect(rentalEstimate("daily", 2, 2)).toEqual({ rate: 4000, total: 16000 });
  });

  it("rejects out-of-range durations and invalid quantities", () => {
    expect(isValidDuration("hourly", 0)).toBe(false);
    expect(isValidDuration("hourly", 9)).toBe(false);
    expect(isValidDuration("hourly", 1.5)).toBe(false);
    expect(isValidDuration("daily", 0)).toBe(false);
    expect(isValidDuration("daily", 14)).toBe(true);
    expect(isValidDuration("daily", 15)).toBe(false);
    expect(rentalEstimate("hourly", 0, 1)).toBeNull();
    expect(rentalEstimate("hourly", 2, 0)).toBeNull();
    expect(rentalEstimate("hourly", 2, -1)).toBeNull();
  });

  it("computes single lesson and multi-day surf package estimates", () => {
    expect(lessonEstimate("LS-BEGIN", 2)).toEqual({ rate: 6000, total: 12000 });
    expect(lessonEstimate("LS-GROUP", 3)).toEqual({ rate: 6000, total: 18000 });
    expect(lessonEstimate("LS-INTER", 1)).toEqual({ rate: 6000, total: 6000 });
    expect(lessonEstimate("LS-PRIVATE", 1)).toEqual({ rate: 7000, total: 7000 });
    expect(lessonEstimate("PKG-3DAY", 1)).toEqual({ rate: 19000, total: 19000 });
    expect(lessonEstimate("PKG-5DAY", 2)).toEqual({ rate: 30000, total: 60000 });
    expect(lessonEstimate("PKG-7DAY", 1)).toEqual({ rate: 43000, total: 43000 });
    expect(lessonEstimate("LS-BEGIN", 0)).toBeNull();
    expect(lessonEstimate("NOPE", 2)).toBeNull();
  });

  it("formats singular and plural durations", () => {
    expect(durationLabel("hourly", 1)).toBe("1 hour");
    expect(durationLabel("hourly", 2)).toBe("2 hours");
    expect(durationLabel("daily", 1)).toBe("1 day");
    expect(durationLabel("daily", 5)).toBe("5 days");
  });
});
