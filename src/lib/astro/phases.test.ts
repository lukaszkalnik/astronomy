import { describe, expect, it } from "vitest";
import { findLunarPhase, LUNAR_PHASE_DEG, moonPhaseName } from "./phases";
import { moonElongationDeg } from "./position";

describe("moonPhaseName", () => {
  it.each([
    [0.01, true, "new"],
    [0.01, false, "new"],
    [0.99, true, "full"],
    [0.99, false, "full"],
    [0.5, true, "firstQuarter"],
    [0.5, false, "lastQuarter"],
    [0.2, true, "waxingCrescent"],
    [0.2, false, "waningCrescent"],
    [0.8, true, "waxingGibbous"],
    [0.8, false, "waningGibbous"],
  ] as const)("illum=%s waxing=%s → %s", (illum, waxing, key) => {
    expect(moonPhaseName(illum, waxing)).toBe(key);
  });

  it("switches at the documented thresholds", () => {
    expect(moonPhaseName(0.0299, true)).toBe("new");
    expect(moonPhaseName(0.03, true)).toBe("waxingCrescent");
    expect(moonPhaseName(0.45, true)).toBe("waxingCrescent");
    expect(moonPhaseName(0.4501, true)).toBe("firstQuarter");
    expect(moonPhaseName(0.55, false)).toBe("waningGibbous");
    expect(moonPhaseName(0.97, false)).toBe("waningGibbous");
    expect(moonPhaseName(0.9701, false)).toBe("full");
  });
});

describe("findLunarPhase", () => {
  it("lands on the requested elongation, forwards and backwards", () => {
    const t0 = Date.UTC(2026, 5, 1);
    for (const target of Object.values(LUNAR_PHASE_DEG)) {
      const fwd = findLunarPhase(t0, target, 1);
      const back = findLunarPhase(t0, target, -1);
      expect(fwd).toBeGreaterThan(t0);
      expect(back).toBeLessThan(t0);
      // One lunation ≈ 29.5 days.
      expect(fwd - back).toBeLessThan(30 * 86_400_000);
      for (const t of [fwd, back]) {
        const diff = ((moonElongationDeg(t) - target + 540) % 360) - 180;
        expect(Math.abs(diff)).toBeLessThan(1e-6);
      }
    }
  });

  it("finds a phase across the year boundary", () => {
    // Full moon 2026-01-03, last quarter 2026-12-30 (see reference.test.ts).
    expect(new Date(findLunarPhase(Date.UTC(2025, 11, 30), 180, 1)).getUTCFullYear()).toBe(2026);
    expect(new Date(findLunarPhase(Date.UTC(2027, 0, 2), 270, -1)).getUTCDate()).toBe(30);
  });

  it("skips a phase less than 1 h ahead (search starts 1 h away)", () => {
    const full = findLunarPhase(Date.UTC(2026, 11, 20), 180, 1);
    expect(findLunarPhase(full - 30 * 60_000, 180, 1) - full).toBeGreaterThan(29 * 86_400_000);
  });

  it("returns the start time when no phase is found", () => {
    // An unreachable target (elongation never equals NaN) exhausts the search.
    expect(findLunarPhase(0, Number.NaN, 1)).toBe(0);
  });
});
