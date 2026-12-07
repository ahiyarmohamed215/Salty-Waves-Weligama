import { describe, expect, it } from "vitest";
import { durationLabel, formatLKR, isValidDuration, lessonEstimate, rentalEstimate } from "@/lib/pricing";
import { HELP_ME_CHOOSE } from "@/data/boards";

describe("pricing calculations", () => {
  it("computes the SRS illustrative example: 2 boards × 2 hours × LKR 1,000 = LKR 4,000", () => {
    const est = rentalEstimate("SW-SOFT-80", "hourly", 2, 2);
    expect(est).toEqual({ rate: 1000, total: 4000, isFromPrice: false });
    expect(formatLKR(est!.total)).toBe("LKR 4,000");
  });

  it("computes daily and weekly rates without silently combining periods", () => {
    expect(rentalEstimate("SW-SOFT-80", "daily", 3, 1)).toEqual({ rate: 3500, total: 10500, isFromPrice: false });
    expect(rentalEstimate("SW-SOFT-80", "daily", 6, 1)).toEqual({ rate: 3500, total: 21000, isFromPrice: false });
    expect(rentalEstimate("SW-SOFT-80", "weekly", 2, 2)).toEqual({ rate: 15000, total: 60000, isFromPrice: false });
  });

  it("rejects out-of-range durations and invalid quantities", () => {
    expect(isValidDuration("hourly", 0)).toBe(false);
    expect(isValidDuration("hourly", 9)).toBe(false);
    expect(isValidDuration("hourly", 1.5)).toBe(false);
    expect(isValidDuration("daily", 7)).toBe(false);
    expect(isValidDuration("weekly", 5)).toBe(false);
    expect(rentalEstimate("SW-SOFT-80", "hourly", 0, 1)).toBeNull();
    expect(rentalEstimate("SW-SOFT-80", "hourly", 2, 0)).toBeNull();
    expect(rentalEstimate("SW-SOFT-80", "hourly", 2, -1)).toBeNull();
    expect(rentalEstimate("UNKNOWN-ID", "hourly", 2, 1)).toBeNull();
  });

  it("returns an indicative 'from' price for help-me-choose", () => {
    const est = rentalEstimate(HELP_ME_CHOOSE, "daily", 2, 1);
    expect(est).toEqual({ rate: 3500, total: 7000, isFromPrice: true });
  });

  it("computes lesson session estimates", () => {
    expect(lessonEstimate("LS-BEGIN", 3)).toEqual({ rate: 6000, total: 18000 });
    expect(lessonEstimate("LS-BEGIN", 0)).toBeNull();
    expect(lessonEstimate("NOPE", 2)).toBeNull();
  });

  it("formats singular and plural durations", () => {
    expect(durationLabel("hourly", 1)).toBe("1 hour");
    expect(durationLabel("hourly", 2)).toBe("2 hours");
    expect(durationLabel("daily", 1)).toBe("1 day");
    expect(durationLabel("weekly", 3)).toBe("3 weeks");
  });
});
