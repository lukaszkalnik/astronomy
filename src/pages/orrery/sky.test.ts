import { describe, expect, it } from "vitest";
import {
  cross,
  DEG_PER_RAD,
  dot,
  observerFrame,
  planetPosition,
  PLANETS,
  RAD_PER_DEG,
  sunMoonPosition,
} from "../../lib/astro";
import { SYSTEM_VIEW } from "./camera";
import { projectDirection, viewPose } from "./pose";
import {
  LANDING_GROUND_SHARE,
  landingAltDeg,
  landingLook,
  MAX_SKY_AUTO_ENLARGE,
  MIN_SKY_DISC_PX,
  MOON_MEAN_RADIUS_DEG,
  SKY_ENLARGE_FACTOR,
  SKY_SCALE_SHOWN_FROM,
  skyBodyScale,
  PLANET_LABEL_FROM,
  planetLabelled,
  skyAt,
  skyKind,
  skyLight,
  starBrightness,
  starVisibility,
  toLocal,
} from "./sky";
import { surfaceView } from "./view";

/** Angle between two (alt, az) directions, deg. */
function separationDeg(
  a: { altDeg: number; azDeg: number },
  b: { altDeg: number; azDeg: number },
): number {
  const [h1, h2] = [a.altDeg * RAD_PER_DEG, b.altDeg * RAD_PER_DEG];
  const dAz = (a.azDeg - b.azDeg) * RAD_PER_DEG;
  const c = Math.sin(h1) * Math.sin(h2) + Math.cos(h1) * Math.cos(h2) * Math.cos(dAz);
  return Math.acos(Math.min(1, Math.max(-1, c))) * DEG_PER_RAD;
}

/** Dates and places for the accuracy check (both hemispheres, day and night, Moon up and down). */
const CASES = [
  ["Köln, winter evening", "2026-12-21T19:30Z", 50.94, 6.96],
  ["Köln, summer noon", "2026-06-21T11:30Z", 50.94, 6.96],
  ["Sydney, full moon night", "2026-03-03T13:00Z", -33.87, 151.21],
  ["Quito, morning", "2026-09-23T12:00Z", -0.18, -78.47],
  ["North Cape, midnight sun", "2026-06-21T22:00Z", 71.17, 25.78],
  ["Cairo, 2031", "2031-01-10T03:00Z", 30.04, 31.24],
] as const;

describe("surface sky matches sunMoonPosition() (task 0029, ±0.1°)", () => {
  it.each(CASES)("%s", (_, iso, latDeg, lonDeg) => {
    const tMs = Date.parse(iso);
    const ref = sunMoonPosition(tMs, latDeg, lonDeg);
    const frame = observerFrame(tMs, latDeg, lonDeg);
    const sky = skyAt(tMs, frame);
    expect(separationDeg(sky.sun, ref.sun)).toBeLessThan(0.1);
    expect(separationDeg(sky.moon, ref.moon)).toBeLessThan(0.1);
    // The local direction agrees with its own alt / az.
    expect(Math.asin(sky.moon.dir[2]) * DEG_PER_RAD).toBeCloseTo(sky.moon.altDeg, 9);
  });

  it.each(CASES)(
    "%s: the surface camera looking at the Sun / Moon has it in the middle",
    (_, iso, latDeg, lonDeg) => {
      const tMs = Date.parse(iso);
      const ref = sunMoonPosition(tMs, latDeg, lonDeg);
      const frame = observerFrame(tMs, latDeg, lonDeg);
      const sky = skyAt(tMs, frame);
      for (const [bodyRef, bodySky] of [
        [ref.sun, sky.sun],
        [ref.moon, sky.moon],
      ] as const) {
        const lookAltDeg = Math.max(-10, bodyRef.altDeg);
        const pose = viewPose(
          surfaceView(SYSTEM_VIEW, { lookAzDeg: bodyRef.azDeg, lookAltDeg, fovDeg: 40 }),
          [1, 0, 0],
          frame,
          1.5,
        );
        // The sky scene uses the pose in the local frame, as the renderer does.
        const local = {
          forward: toLocal(frame, pose.forward),
          up: toLocal(frame, pose.up),
          fovDeg: pose.fovDeg,
        };
        const p = projectDirection(local, bodySky.dir, 1.5);
        expect(p).not.toBeNull();
        // Within 0.1° of the centre (40° view: 0.1° = 0.0025 of the height), unless clamped below −10°.
        const tol = (0.1 / 40) * 1;
        if (bodyRef.altDeg >= -10) {
          expect(Math.abs((p?.y ?? 0) - 0.5)).toBeLessThan(tol);
          expect(Math.abs((p?.x ?? 0) - 0.5)).toBeLessThan(tol / 1.5);
        }
      }
    },
  );

  it("covers day, night, both hemispheres and the Moon above and below the horizon", () => {
    const refs = CASES.map(([, iso, lat, lon]) => sunMoonPosition(Date.parse(iso), lat, lon));
    expect(Math.max(...refs.map((r) => r.sun.altDeg))).toBeGreaterThan(30);
    expect(Math.min(...refs.map((r) => r.sun.altDeg))).toBeLessThan(-18);
    expect(Math.max(...refs.map((r) => r.moon.altDeg))).toBeGreaterThan(30);
    expect(Math.min(...refs.map((r) => r.moon.altDeg))).toBeLessThan(0);
  });

  it("gives true angular sizes (about 0.26° radius for both)", () => {
    const tMs = Date.parse("2026-12-21T19:30Z");
    const sky = skyAt(tMs, observerFrame(tMs, 50.94, 6.96));
    expect(sky.sun.radiusDeg).toBeGreaterThan(0.26);
    expect(sky.sun.radiusDeg).toBeLessThan(0.274);
    expect(sky.moon.radiusDeg).toBeGreaterThan(0.24);
    expect(sky.moon.radiusDeg).toBeLessThan(0.285);
  });

  it("lights the Moon from the Sun: full moon lit from behind the observer, new moon from beyond", () => {
    // 3 March 2026 full moon, 19 March 2026 new moon (USNO).
    const full = Date.parse("2026-03-03T11:38Z");
    const skyF = skyAt(full, observerFrame(full, 50.94, 6.96));
    expect(dot(skyF.moonToSun, skyF.moon.dir)).toBeLessThan(-0.99);
    const nw = Date.parse("2026-03-19T01:23Z");
    const skyN = skyAt(nw, observerFrame(nw, 50.94, 6.96));
    expect(dot(skyN.moonToSun, skyN.moon.dir)).toBeGreaterThan(0.99);
  });

  it("mirrors the lit side on the southern hemisphere", () => {
    // First quarter (25 March 2026): sunlight from the west of the Moon. In the
    // north that is its right side seen facing south; in the south (facing north) its left.
    const tMs = Date.parse("2026-03-26T19:00Z");
    for (const [latDeg, lonDeg, sign] of [
      [50.94, 6.96, 1],
      [-33.92, 18.42, -1],
    ] as const) {
      const frame = observerFrame(tMs, latDeg, lonDeg);
      const sky = skyAt(tMs, frame);
      // Screen-right of a camera looking at the Moon with the zenith up.
      const pose = viewPose(
        surfaceView(SYSTEM_VIEW, {
          lookAzDeg: sky.moon.azDeg,
          lookAltDeg: sky.moon.altDeg,
          fovDeg: 20,
        }),
        [1, 0, 0],
        frame,
        1.5,
      );
      const right = cross(toLocal(frame, pose.forward), toLocal(frame, pose.up));
      expect(Math.sign(dot(sky.moonToSun, right))).toBe(sign);
    }
  });
});

describe("landingAltDeg", () => {
  /** Where the south point of the horizon lands (y from the top) when landing in a figure of `aspect`. */
  function horizonY(aspect: number, lookAzDeg = 180): number | undefined {
    const t = Date.parse("2026-12-21T19:30Z");
    const frame = observerFrame(t, 50.94, 6.96);
    const look = { lookAzDeg, lookAltDeg: landingAltDeg(aspect), fovDeg: 200 };
    const pose = viewPose(surfaceView(SYSTEM_VIEW, look), [1, 0, 0], frame, aspect);
    const local = { ...pose, forward: toLocal(frame, pose.forward), up: toLocal(frame, pose.up) };
    const az = lookAzDeg * RAD_PER_DEG;
    return projectDirection(local, [Math.sin(az), Math.cos(az), 0], aspect)?.y;
  }

  it("puts the horizon in the lower ~18 % of a wide figure (laptop, landscape phone)", () => {
    for (const aspect of [1.4, 1.6, 2, 2.4]) {
      expect(horizonY(aspect)).toBeCloseTo(1 - LANDING_GROUND_SHARE, 3);
    }
    // About 51° up on a laptop figure (the old fixed look was 15°: 41 % ground).
    expect(landingAltDeg(1.6)).toBeCloseTo(51, 0);
  });

  it("on a tall figure (upright phone) stops before the top edge passes the zenith to the far horizon", () => {
    for (const aspect of [0.6, 0.82, 0.95, 1.1]) {
      const alt = landingAltDeg(aspect);
      const y = horizonY(aspect) ?? 0;
      // Ground at most ~27 % (360 px phone, 0.82; a very tall 0.6 figure: under 40 %), never less than asked.
      expect(y).toBeLessThanOrEqual(1 - LANDING_GROUND_SHARE + 1e-9);
      expect(y).toBeGreaterThan(aspect >= 0.8 ? 0.73 : 0.6);
      // The point of the far horizon at the top edge's direction is not inside the view.
      const t = Date.parse("2026-12-21T19:30Z");
      const frame = observerFrame(t, 50.94, 6.96);
      const pose = viewPose(
        surfaceView(SYSTEM_VIEW, { lookAzDeg: 180, lookAltDeg: alt, fovDeg: 200 }),
        [1, 0, 0],
        frame,
        aspect,
      );
      const local = { ...pose, forward: toLocal(frame, pose.forward), up: toLocal(frame, pose.up) };
      const north = projectDirection(local, [0, 1, 0], aspect);
      expect(north === null || north.y <= 1e-9).toBe(true);
    }
  });

  it("falls back to 15° for a figure without size", () => {
    expect(landingAltDeg(0)).toBe(15);
    expect(landingAltDeg(Number.NaN)).toBe(15);
    expect(landingAltDeg(1000)).toBe(15);
  });
});

describe("landingLook", () => {
  const ASPECT = 1.6;
  it("looks at the Sun by day, else the Moon, else towards the equator – the sky filling the figure", () => {
    const day = Date.parse("2026-06-21T11:30Z");
    const skyD = skyAt(day, observerFrame(day, 50.94, 6.96));
    expect(landingLook(skyD, 50.94, ASPECT).lookAzDeg).toBeCloseTo(skyD.sun.azDeg, 9);
    expect(landingLook(skyD, 50.94, ASPECT).lookAltDeg).toBeCloseTo(landingAltDeg(ASPECT), 9);
    const night = Date.parse("2026-12-21T19:30Z");
    const skyN = skyAt(night, observerFrame(night, 50.94, 6.96));
    expect(skyN.sun.altDeg).toBeLessThan(0);
    expect(skyN.moon.altDeg).toBeGreaterThan(0);
    expect(landingLook(skyN, 50.94, ASPECT).lookAzDeg).toBeCloseTo(skyN.moon.azDeg, 9);
    const down = { ...skyN, moon: { ...skyN.moon, altDeg: -5 } };
    expect(landingLook(down, 50.94, ASPECT)).toEqual({
      lookAzDeg: 180,
      lookAltDeg: landingAltDeg(ASPECT),
      fovDeg: 200,
    });
    expect(landingLook(down, -33, ASPECT).lookAzDeg).toBe(0);
  });

  it("on a very wide figure, a high body raises the view to 30° below it", () => {
    const night = Date.parse("2026-12-21T19:30Z");
    const skyN = skyAt(night, observerFrame(night, 50.94, 6.96));
    const high = { ...skyN, moon: { ...skyN.moon, altDeg: 80 } };
    expect(landingAltDeg(4)).toBeLessThan(30);
    expect(landingLook(high, 50.94, 4).lookAltDeg).toBe(50);
  });
});

describe("skyLight", () => {
  it("runs from day through twilight to night, weights adding up to 1", () => {
    expect(skyLight(30)).toEqual({ day: 1, twilight: 0, night: 0 });
    expect(skyLight(-3)).toEqual({ day: 0, twilight: 1, night: 0 });
    expect(skyLight(-30)).toEqual({ day: 0, twilight: 0, night: 1 });
    for (let alt = -20; alt <= 10; alt += 0.5) {
      const l = skyLight(alt);
      expect(l.day + l.twilight + l.night).toBeCloseTo(1, 12);
      expect(Math.min(l.day, l.twilight, l.night)).toBeGreaterThanOrEqual(0);
    }
    expect(skyLight(NaN)).toEqual({ day: 1, twilight: 0, night: 0 });
  });

  it("names the sky by the largest weight", () => {
    expect(skyKind(skyLight(20))).toBe("day");
    expect(skyKind(skyLight(-2))).toBe("twilight");
    expect(skyKind(skyLight(-15))).toBe("night");
  });
});

describe("stars (task 0036)", () => {
  it("come out between −3° and −12° Sun altitude", () => {
    expect(starVisibility(20)).toBe(0);
    expect(starVisibility(-3)).toBe(0);
    expect(starVisibility(-7.5)).toBeCloseTo(0.5, 9);
    expect(starVisibility(-12)).toBe(1);
    expect(starVisibility(-40)).toBe(1);
    expect(starVisibility(Number.NaN)).toBe(0);
  });

  it("bright stars first and brighter; nothing by day", () => {
    expect(starBrightness(-1.46, 0)).toBe(0);
    expect(starBrightness(3.4, 0)).toBe(0);
    expect(starBrightness(-1.46, 0.2)).toBeGreaterThan(0);
    expect(starBrightness(3.4, 0.5)).toBe(0);
    expect(starBrightness(-1.46, 1)).toBeCloseTo(1, 2);
    expect(starBrightness(3.4, 1)).toBeCloseTo(0.4, 9);
    for (const v of [0.3, 0.7, 1]) {
      expect(starBrightness(0, v)).toBeGreaterThanOrEqual(starBrightness(2, v));
    }
  });

  it("places Polaris near the north at the latitude's altitude, Sirius low in the south on a winter night", () => {
    const t = Date.parse("2026-12-21T23:00Z");
    const sky = skyAt(t, observerFrame(t, 50.94, 6.96));
    const altAz = (d: readonly number[]) => ({
      altDeg: Math.asin(d[2] ?? 0) * DEG_PER_RAD,
      azDeg: (Math.atan2(d[0] ?? 0, d[1] ?? 0) * DEG_PER_RAD + 360) % 360,
    });
    // Polaris (α UMi, HR 424): the catalogue's only star within 1° of the pole.
    const polaris = sky.stars.find((s) => s.mag === 2.02);
    const sirius = sky.stars[0];
    expect(polaris && sirius).toBeTruthy();
    if (!polaris || !sirius) return;
    expect(Math.abs(altAz(polaris.dir).altDeg - 50.94)).toBeLessThan(1);
    const s = altAz(sirius.dir);
    expect(s.altDeg).toBeGreaterThan(15);
    expect(s.altDeg).toBeLessThan(25);
    // Sirius culminates about 40 min after local midnight in late December: still south-east of south.
    expect(s.azDeg).toBeGreaterThan(150);
    expect(s.azDeg).toBeLessThan(180);
  });
});

describe("planets (task 0037)", () => {
  const altAz = (d: readonly number[]) => ({
    altDeg: Math.asin(d[2] ?? 0) * DEG_PER_RAD,
    azDeg: (Math.atan2(d[0] ?? 0, d[1] ?? 0) * DEG_PER_RAD + 360) % 360,
  });

  it.each(CASES)("%s: Mercury … Saturn match planetPosition() (±0.1°)", (_, iso, lat, lon) => {
    const t = Date.parse(iso);
    const sky = skyAt(t, observerFrame(t, lat, lon));
    expect(sky.planets.map((p) => p.key)).toEqual(PLANETS);
    for (const p of sky.planets) {
      const ref = planetPosition(p.key, t, lat, lon);
      expect(separationDeg(altAz(p.dir), ref)).toBeLessThan(0.1);
      expect(Math.abs(p.altDeg - ref.altDeg)).toBeLessThan(0.1);
      expect(p.mag).toBeCloseTo(ref.mag, 6);
    }
  });

  it("are labelled only above the horizon and once bright enough", () => {
    const venus = { altDeg: 20, mag: -4.2 };
    const saturn = { altDeg: 20, mag: 0.8 };
    expect(planetLabelled(venus, 0)).toBe(false);
    expect(planetLabelled(venus, 0.4)).toBe(true);
    expect(planetLabelled({ ...venus, altDeg: -1 }, 1)).toBe(false);
    // Fainter planets need a darker sky.
    expect(planetLabelled(saturn, 0.4)).toBe(false);
    expect(planetLabelled(saturn, 1)).toBe(true);
    expect(starBrightness(saturn.mag, 1)).toBeGreaterThanOrEqual(PLANET_LABEL_FROM);
  });

  it("puts Saturn high in the south-south-east on a late-November evening in Köln (Horizons: 36.6°, 152.4°)", () => {
    const t = Date.parse("2026-11-30T18:00Z");
    const saturn = skyAt(t, observerFrame(t, 50.94, 6.96)).planets.find((p) => p.key === "saturn");
    expect(saturn).toBeTruthy();
    if (!saturn) return;
    expect(separationDeg(altAz(saturn.dir), { altDeg: 36.576, azDeg: 152.446 })).toBeLessThan(0.1);
  });
});

describe("skyBodyScale (task 0040)", () => {
  it("enlarges the discs to a readable size in a wide view and is true when zoomed in", () => {
    // 4 px per degree (a 200° view on a laptop): the Moon would be 2 px.
    const wide = skyBodyScale(4, false);
    expect(wide * 2 * MOON_MEAN_RADIUS_DEG * 4).toBeCloseTo(MIN_SKY_DISC_PX, 9);
    expect(skyBodyScale(1000, false)).toBe(1);
    // A tiny view never gets a giant Moon.
    expect(skyBodyScale(0.1, false)).toBe(MAX_SKY_AUTO_ENLARGE);
    expect(skyBodyScale(0, false)).toBe(1);
  });

  it("shrinks smoothly while zooming in, and is never just above 1", () => {
    let prev = Infinity;
    for (let pxPerDeg = 1; pxPerDeg < 200; pxPerDeg *= 1.05) {
      const s = skyBodyScale(pxPerDeg, false);
      expect(s).toBeLessThanOrEqual(prev);
      expect(s === 1 || s >= SKY_SCALE_SHOWN_FROM).toBe(true);
      prev = s;
    }
  });

  it("keeps at least the switch's factor when the switch is on", () => {
    expect(skyBodyScale(1000, true)).toBe(SKY_ENLARGE_FACTOR);
    expect(skyBodyScale(4, true)).toBe(skyBodyScale(4, false));
  });
});
