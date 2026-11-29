import { describe, expect, it } from "vitest";
import { createFormatter } from "../../lib/format";
import { sunsetLegacy } from "../../../tests/fixtures/sunsetLegacy";
import {
  approxDateForEclLon,
  dayOfYearForEclLon,
  eclLonAfterKey,
  eclLonForDayOfYear,
  eclLonFromOrbitPoint,
  ORBIT_FLATTEN,
  orbitAngleRad,
  sameEclLon,
} from "./orbitGeometry";

describe("approxDateForEclLon", () => {
  // Legacy dateFor() used its own month table with "Sep."; Intl (de-DE) writes "Sept.".
  it.each(sunsetLegacy.orbitDate.map((o) => [o.eclLonDeg, o] as const))(
    "λ = %s° matches the legacy label",
    (_, o) => {
      const label = createFormatter("de-DE").dayMonthShort(
        approxDateForEclLon(o.eclLonDeg).getTime(),
      );
      expect(label).toBe(o.label.replace("Sep.", "Sept."));
    },
  );
});

describe("eclLonFromOrbitPoint", () => {
  it("inverts orbitAngleRad on the drawn ellipse", () => {
    const rx = 86;
    for (const lam of [0, 45, 90, 180, 271, 359]) {
      const psi = orbitAngleRad(lam);
      const lamBack = eclLonFromOrbitPoint(Math.cos(psi) * rx, Math.sin(psi) * rx * ORBIT_FLATTEN);
      expect(lamBack).toBeCloseTo(lam, 9);
    }
  });
  it("puts the March equinox at the bottom of the figure", () => {
    expect(eclLonFromOrbitPoint(0, 10)).toBeCloseTo(0, 12);
    expect(eclLonFromOrbitPoint(-10, 0)).toBeCloseTo(90, 12);
  });
});

describe("sameEclLon", () => {
  it("matches equal longitudes, also across 0°/360°", () => {
    expect(sameEclLon(90, 90)).toBe(true);
    expect(sameEclLon(270, 270.5)).toBe(true);
    expect(sameEclLon(359.8, 0.2)).toBe(true);
    expect(sameEclLon(0, 360)).toBe(true);
  });
  it("does not match other or opposite longitudes", () => {
    expect(sameEclLon(90, 270)).toBe(false);
    expect(sameEclLon(0, 180)).toBe(false);
    expect(sameEclLon(90, 91)).toBe(false);
    expect(sameEclLon(90, 0)).toBe(false);
  });
});

describe("dayOfYearForEclLon / eclLonForDayOfYear (URL `day`)", () => {
  it("puts the equinoxes and solstices on their usual days", () => {
    expect(dayOfYearForEclLon(0)).toBe(80); // 21 March
    expect(dayOfYearForEclLon(90)).toBe(171); // 20 June
    expect(dayOfYearForEclLon(270)).toBe(354); // 20 December
    expect(dayOfYearForEclLon(359.9)).toBe(80);
  });

  it("snaps days near a season point to it, so the chip lights up", () => {
    expect(eclLonForDayOfYear(172)).toBe(90);
    expect(eclLonForDayOfYear(171)).toBe(90);
    expect(eclLonForDayOfYear(80)).toBe(0);
    expect(eclLonForDayOfYear(355)).toBe(270);
    expect(eclLonForDayOfYear(173)).toBeCloseTo(91.66, 1);
    expect(eclLonForDayOfYear(169)).toBeCloseTo(87.72, 1);
  });

  it("round-trips every day (to the season day near a season point) and every λ to a day", () => {
    const seasonDays = [0, 90, 180, 270].map(dayOfYearForEclLon);
    for (let day = 1; day <= 365; day++) {
      const back = dayOfYearForEclLon(eclLonForDayOfYear(day));
      if (back !== day) {
        expect(seasonDays, `day ${day}`).toContain(back);
        expect(Math.abs(back - day), `day ${day}`).toBeLessThanOrEqual(1);
      }
    }
    expect(dayOfYearForEclLon(eclLonForDayOfYear(366))).toBe(1);
    for (let lam = 0; lam < 360; lam += 0.7) {
      const back = eclLonForDayOfYear(dayOfYearForEclLon(lam));
      const diff = ((((back - lam) % 360) + 540) % 360) - 180;
      // Rounded to a day (≤ 0.5 d) plus the season snap (< 1.5 d): under 2 days ≈ 2°.
      expect(Math.abs(diff), `λ ${lam}`).toBeLessThan(2);
    }
  });
});

describe("eclLonAfterKey", () => {
  it("steps forward and back through the year, wrapping at 360°", () => {
    expect(eclLonAfterKey("ArrowRight", 90)).toBe(95);
    expect(eclLonAfterKey("ArrowUp", 90)).toBe(95);
    expect(eclLonAfterKey("ArrowLeft", 90)).toBe(85);
    expect(eclLonAfterKey("ArrowDown", 0)).toBe(355);
    expect(eclLonAfterKey("ArrowRight", 357)).toBe(0);
    expect(eclLonAfterKey("PageUp", 90)).toBe(120);
    expect(eclLonAfterKey("PageDown", 10)).toBe(0);
    expect(eclLonAfterKey("PageDown", 0)).toBe(330);
  });

  it("snaps an off-grid position (from dragging) to the step grid", () => {
    expect(eclLonAfterKey("ArrowRight", 92.4)).toBe(95);
    expect(eclLonAfterKey("ArrowLeft", 92.4)).toBe(90);
  });

  it("goes to the March equinox with Home and ignores other keys", () => {
    expect(eclLonAfterKey("Home", 200)).toBe(0);
    expect(eclLonAfterKey("Enter", 200)).toBeNull();
  });
});
