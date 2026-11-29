import { describe, expect, it } from "vitest";
import { DEG_PER_RAD, RAD_PER_DEG, SUN_DIAMETER_DEG, sunsetGeometry } from "../../lib/astro";
import { racePathDir, raceSunDeg } from "./raceGeometry";

const LATS = [0, 20, 40.7, 51, 59.3, 65, 69.7] as const;
const DECLS = [-23.44, -12, 0, 12, 23.44] as const;

describe("race view geometry", () => {
  it("draws every path at the true crossing angle γ, for every latitude and season", () => {
    for (const lat of LATS) {
      for (const decl of DECLS) {
        const g = sunsetGeometry(lat, decl);
        if (g.state !== "ok") continue;
        for (const side of [1, -1] as const) {
          const [dx, dy] = racePathDir(g.gammaDeg, side);
          // Angle between the path and the horizon line (x axis)
          expect(Math.atan2(-dy, Math.abs(dx)) * DEG_PER_RAD).toBeCloseTo(g.gammaDeg, 9);
          expect(Math.sign(dx)).toBe(side);
          // The sun moves along that path …
          const s = raceSunDeg(g, g.durationMin / 2, side);
          const start = SUN_DIAMETER_DEG / 2;
          expect(Math.atan2(start - s.altDeg, Math.abs(s.xDeg)) * DEG_PER_RAD).toBeCloseTo(
            g.gammaDeg,
            9,
          );
        }
      }
    }
  });

  it("sinks by one disc diameter in the sunset's duration, at 15°/h · cos δ along the path", () => {
    for (const lat of LATS) {
      for (const decl of DECLS) {
        const g = sunsetGeometry(lat, decl);
        if (g.state !== "ok") continue;
        const end = raceSunDeg(g, g.durationMin, 1);
        expect(end.altDeg).toBeCloseTo(-SUN_DIAMETER_DEG / 2, 9);
        // Speed along the daily circle: the Earth turns 15°/h, the circle has radius cos δ.
        const oneMin = raceSunDeg(g, 1, 1);
        const along = Math.hypot(oneMin.xDeg, SUN_DIAMETER_DEG / 2 - oneMin.altDeg);
        if (g.durationMin >= 1) {
          expect(along * 60).toBeCloseTo(15 * Math.cos(decl * RAD_PER_DEG), 6);
        }
        // Capped at the end of the sunset
        expect(raceSunDeg(g, g.durationMin + 5, 1)).toEqual(end);
      }
    }
  });
});
