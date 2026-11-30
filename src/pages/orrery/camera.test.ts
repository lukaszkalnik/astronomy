import { describe, expect, it } from "vitest";
import { add, dot, earthHeliocentricAu, length, sub, type Vec3 } from "../../lib/astro";
import {
  cameraAfterKey,
  cameraFromOffsetWorld,
  cameraInSun,
  cameraOffsetWorld,
  cameraTargetAu,
  camerasClose,
  clampCamera,
  EARTH_VIEW_DISTANCE_AU,
  earthViewCamera,
  fitDistanceAu,
  FOV_DEG,
  interpolateCamera,
  keepOutOfSun,
  KEY_TURN_DEG,
  KEY_ZOOM_FACTOR,
  MAX_DISTANCE_AU,
  MAX_ELEVATION_DEG,
  MIN_DISTANCE_AU,
  smoothstep,
  SUN_CLEARANCE_RADII,
  SYSTEM_VIEW,
  SYSTEM_VIEW_RADIUS_AU,
  systemViewCamera,
  TARGET_EARTH_WITHIN_AU,
  TARGET_SUN_FROM_AU,
  targetBlend,
} from "./camera";
import { EARTH_RADIUS_AU, sceneScale, scaleBlendForDistance, scaleForCamera } from "./scale";
import type { OrbitCamera } from "./state";

const close = (a: Vec3, b: Vec3, digits = 12): void => {
  a.forEach((v, i) => expect(v).toBeCloseTo(b[i] ?? Number.NaN, digits));
};
const cam = (distance: number, azimuthDeg: number, elevationDeg: number): OrbitCamera => ({
  distance,
  azimuthDeg,
  elevationDeg,
});

describe("cameraOffsetWorld", () => {
  it("places the camera by distance, azimuth and elevation", () => {
    close(cameraOffsetWorld(cam(2, 0, 0)), [2, 0, 0]);
    close(cameraOffsetWorld(cam(2, 90, 0)), [0, 2, 0]);
    close(cameraOffsetWorld(cam(3, 45, 90)), [0, 0, 3]);
    const o = cameraOffsetWorld(cam(5, 123, -30));
    expect(Math.hypot(...o)).toBeCloseTo(5, 12);
    expect(o[2]).toBeCloseTo(-2.5, 12);
  });
});

describe("cameraFromOffsetWorld", () => {
  it("is the inverse of cameraOffsetWorld", () => {
    for (const c of [cam(2.6, -100, 25), cam(0.01, 170, -60), cam(1e-4 * 2, 0, 0)]) {
      const back = cameraFromOffsetWorld(cameraOffsetWorld(c));
      expect(back.distance).toBeCloseTo(c.distance, 12);
      expect(back.azimuthDeg).toBeCloseTo(c.azimuthDeg, 9);
      expect(back.elevationDeg).toBeCloseTo(c.elevationDeg, 9);
    }
  });

  it("clamps an offset over the pole and survives a zero offset", () => {
    expect(cameraFromOffsetWorld([0, 0, 1]).elevationDeg).toBe(MAX_ELEVATION_DEG);
    expect(cameraFromOffsetWorld([0, 0, -1]).elevationDeg).toBe(-MAX_ELEVATION_DEG);
    const zero = cameraFromOffsetWorld([0, 0, 0]);
    expect(zero.distance).toBe(MIN_DISTANCE_AU);
    expect(Number.isFinite(zero.azimuthDeg)).toBe(true);
  });
});

describe("clampCamera", () => {
  it("limits distance and elevation, wraps azimuth", () => {
    expect(clampCamera(cam(100, 0, 0)).distance).toBe(MAX_DISTANCE_AU);
    expect(clampCamera(cam(0, 0, 0)).distance).toBe(MIN_DISTANCE_AU);
    expect(clampCamera(cam(-1, 0, 0)).distance).toBe(MIN_DISTANCE_AU);
    expect(clampCamera(cam(1, 0, 90)).elevationDeg).toBe(MAX_ELEVATION_DEG);
    expect(clampCamera(cam(1, 0, -120)).elevationDeg).toBe(-MAX_ELEVATION_DEG);
    expect(clampCamera(cam(1, 270, 0)).azimuthDeg).toBe(-90);
    expect(clampCamera(cam(1, -190, 0)).azimuthDeg).toBe(170);
  });

  it("falls back to the system view for non-finite values", () => {
    const c = clampCamera(cam(Number.NaN, Number.POSITIVE_INFINITY, Number.NaN));
    expect(c).toEqual(SYSTEM_VIEW);
    expect(clampCamera(cam(Number.POSITIVE_INFINITY, 0, 0)).distance).toBe(MAX_DISTANCE_AU);
  });

  it("leaves a camera within its limits unchanged", () => {
    expect(clampCamera(SYSTEM_VIEW)).toEqual(SYSTEM_VIEW);
  });
});

describe("zoom range", () => {
  it("reaches from beyond the Earth's orbit to a few Earth radii", () => {
    expect(MAX_DISTANCE_AU).toBeGreaterThan(SYSTEM_VIEW_RADIUS_AU * 2);
    expect(MIN_DISTANCE_AU / EARTH_RADIUS_AU).toBeGreaterThan(2);
    expect(MIN_DISTANCE_AU / EARTH_RADIUS_AU).toBeLessThan(5);
  });

  it("is at true scale at the closest distance and schematic at the system view", () => {
    expect(scaleBlendForDistance(MIN_DISTANCE_AU)).toBe(1);
    expect(scaleBlendForDistance(SYSTEM_VIEW.distance)).toBe(0);
  });

  it("lets the Earth grow on screen all the way while zooming in", () => {
    let prev = 0;
    for (let d = SYSTEM_VIEW.distance; d >= MIN_DISTANCE_AU; d /= 1.05) {
      const apparent = sceneScale(scaleBlendForDistance(d)).earthRadiusAu / d;
      expect(apparent).toBeGreaterThan(prev);
      prev = apparent;
    }
  });

  it("never puts the camera inside the (enlarged) Earth when it circles the Earth", () => {
    for (let d = MIN_DISTANCE_AU; d < TARGET_EARTH_WITHIN_AU; d *= 1.05) {
      expect(d).toBeGreaterThan(2 * sceneScale(scaleBlendForDistance(d)).earthRadiusAu);
    }
  });
});

describe("target hand-over", () => {
  const earth: Vec3 = [0.3, -0.9, 0.0001];

  it("circles the Sun far out and the Earth close in", () => {
    expect(targetBlend(TARGET_SUN_FROM_AU)).toBe(0);
    expect(targetBlend(MAX_DISTANCE_AU)).toBe(0);
    expect(targetBlend(TARGET_EARTH_WITHIN_AU)).toBe(1);
    expect(targetBlend(MIN_DISTANCE_AU)).toBe(1);
    close(cameraTargetAu(SYSTEM_VIEW.distance, earth), [0, 0, 0]);
    close(cameraTargetAu(EARTH_VIEW_DISTANCE_AU, earth), earth);
  });

  it("slides monotonically and without a jump in between", () => {
    let prev = cameraTargetAu(TARGET_SUN_FROM_AU * 1.01, earth);
    let prevW = 0;
    for (let d = TARGET_SUN_FROM_AU * 1.01; d > TARGET_EARTH_WITHIN_AU * 0.99; d /= 1.01) {
      const w = targetBlend(d);
      expect(w).toBeGreaterThanOrEqual(prevW);
      const t = cameraTargetAu(d, earth);
      // 1 % closer moves the target by at most a few hundredths of the Sun–Earth distance.
      expect(length(sub(t, prev))).toBeLessThan(0.03);
      prev = t;
      prevW = w;
    }
  });

  it("smoothstep eases in and out", () => {
    expect(smoothstep(-1)).toBe(0);
    expect(smoothstep(0.5)).toBe(0.5);
    expect(smoothstep(2)).toBe(1);
    expect(smoothstep(0.1)).toBeLessThan(0.1);
  });
});

describe("presets", () => {
  it("whole system: the default view on wide screens, backs off on narrow ones", () => {
    expect(systemViewCamera(1.8)).toEqual(SYSTEM_VIEW);
    const phone = systemViewCamera(1);
    expect(phone.distance).toBeGreaterThan(SYSTEM_VIEW.distance);
    expect(phone.distance).toBeCloseTo(
      fitDistanceAu(SYSTEM_VIEW_RADIUS_AU, 1, FOV_DEG, SYSTEM_VIEW.elevationDeg),
      12,
    );
    expect(phone.distance).toBeLessThanOrEqual(MAX_DISTANCE_AU);
    expect(targetBlend(phone.distance)).toBe(0);
  });

  it("Earth: close to the Earth, on its day side, the Sun out of the picture", () => {
    const tMs = Date.UTC(2026, 5, 21);
    const earth = earthHeliocentricAu(tMs);
    const c = earthViewCamera(earth);
    expect(targetBlend(c.distance)).toBe(1);
    expect(scaleForCamera(c).s).toBeLessThan(1);
    const camPos = add(earth, cameraOffsetWorld(c));
    const toEarth = sub(earth, camPos);
    const toSun = sub([0, 0, 0], camPos);
    const angleDeg =
      (Math.acos(dot(toEarth, toSun) / (length(toEarth) * length(toSun))) * 180) / Math.PI;
    // The Sun lies well outside the field of view (half the diagonal is < 40°).
    expect(angleDeg).toBeGreaterThan(40);
    // The camera is on the Sun's side of the Earth: the Earth is seen mostly lit.
    const earthToCam = sub(camPos, earth);
    const earthToSun = sub([0, 0, 0], earth);
    expect(dot(earthToCam, earthToSun)).toBeGreaterThan(0);
  });
});

describe("cameraAfterKey", () => {
  const c = cam(1, 10, 20);

  it("turns, tilts and zooms", () => {
    expect(cameraAfterKey(c, "ArrowLeft")?.azimuthDeg).toBe(10 + KEY_TURN_DEG);
    expect(cameraAfterKey(c, "ArrowRight")?.azimuthDeg).toBe(10 - KEY_TURN_DEG);
    expect(cameraAfterKey(c, "ArrowUp")?.elevationDeg).toBe(20 + KEY_TURN_DEG);
    expect(cameraAfterKey(c, "ArrowDown")?.elevationDeg).toBe(20 - KEY_TURN_DEG);
    expect(cameraAfterKey(c, "+")?.distance).toBeCloseTo(1 / KEY_ZOOM_FACTOR, 12);
    expect(cameraAfterKey(c, "=")?.distance).toBeCloseTo(1 / KEY_ZOOM_FACTOR, 12);
    expect(cameraAfterKey(c, "-")?.distance).toBeCloseTo(KEY_ZOOM_FACTOR, 12);
    expect(cameraAfterKey(c, "−")?.distance).toBeCloseTo(KEY_ZOOM_FACTOR, 12);
  });

  it("stays within the limits and ignores other keys", () => {
    expect(cameraAfterKey(cam(1, 0, MAX_ELEVATION_DEG), "ArrowUp")?.elevationDeg).toBe(
      MAX_ELEVATION_DEG,
    );
    expect(cameraAfterKey(cam(MIN_DISTANCE_AU, 0, 0), "+")?.distance).toBe(MIN_DISTANCE_AU);
    expect(cameraAfterKey(cam(1, 178, 0), "ArrowLeft")?.azimuthDeg).toBe(-177);
    expect(cameraAfterKey(c, "a")).toBeNull();
    expect(cameraAfterKey(c, "Enter")).toBeNull();
  });
});

describe("interpolateCamera", () => {
  const a = cam(2.6, 170, 25);
  const b = cam(0.026, -170, -15);

  it("starts at a and ends exactly at b", () => {
    expect(camerasClose(interpolateCamera(a, b, 0), a)).toBe(true);
    expect(interpolateCamera(a, b, 1)).toBe(b);
    expect(interpolateCamera(a, b, 5)).toBe(b);
  });

  it("zooms log-linearly and turns the short way round", () => {
    const mid = interpolateCamera(a, b, 0.5);
    expect(mid.distance).toBeCloseTo(0.26, 9);
    // 170° → −170° is 20° the short way, through 180°.
    expect(Math.abs(mid.azimuthDeg)).toBeCloseTo(180, 9);
    expect(mid.elevationDeg).toBeCloseTo(5, 9);
  });
});

describe("camerasClose", () => {
  it("tells tiny changes from real ones", () => {
    const c = cam(1, 179.99999, 10);
    expect(camerasClose(c, cam(1 + 1e-9, -179.99999, 10))).toBe(true);
    expect(camerasClose(c, cam(1.01, 179.99999, 10))).toBe(false);
    expect(camerasClose(c, cam(1, 179, 10))).toBe(false);
    expect(camerasClose(c, cam(1, 179.99999, 10.01))).toBe(false);
  });
});

describe("fitDistanceAu", () => {
  const rad = (deg: number): number => (deg * Math.PI) / 180;

  it("backs off on narrow views: the circle's edge touches the side", () => {
    const wide = fitDistanceAu(1.35, 1.8, 40, 25);
    const narrow = fitDistanceAu(1.35, 0.9, 40, 25);
    expect(narrow).toBeGreaterThan(wide);
    const halfH = Math.atan(Math.tan(rad(20)) * 0.9);
    expect(Math.asin(1.35 / narrow)).toBeCloseTo(halfH, 12);
  });

  it("is limited by the foreshortened height when seen from high above", () => {
    const d = fitDistanceAu(1, 3, 40, 90);
    expect(d).toBeCloseTo(1 / Math.sin(rad(20)), 12);
  });

  it("treats a missing aspect as square", () => {
    expect(fitDistanceAu(1, 0, 40, 25)).toBeCloseTo(fitDistanceAu(1, 1, 40, 25), 12);
  });
});

describe("keepOutOfSun (task 0036)", () => {
  // 2026-03-20: the Earth about 1 AU from the Sun.
  const earthAu = earthHeliocentricAu(Date.UTC(2026, 2, 20));
  const sunwardDeg = Math.atan2(-earthAu[1], -earthAu[0]) * (180 / Math.PI);
  const sunR = (d: number): number => scaleForCamera({ distance: d }).sunRadiusAu;
  const camPos = (c: OrbitCamera): Vec3 =>
    add(cameraTargetAu(c.distance, earthAu), cameraOffsetWorld(c));

  it("finds cameras on the Sun's side of the Earth inside the enlarged Sun", () => {
    const c = cam(0.98, sunwardDeg, 0);
    expect(length(camPos(c))).toBeLessThan(sunR(c.distance));
    expect(cameraInSun(c, earthAu)).toBe(true);
  });

  it("shortens the distance in the same direction to just outside the Sun", () => {
    for (const elevationDeg of [0, 3, -4]) {
      for (const distance of [0.9, 0.98, 1.0, 1.05]) {
        const c = cam(distance, sunwardDeg, elevationDeg);
        if (!cameraInSun(c, earthAu)) continue;
        const out = keepOutOfSun(c, earthAu);
        expect(out.azimuthDeg).toBe(c.azimuthDeg);
        expect(out.elevationDeg).toBe(c.elevationDeg);
        expect(out.distance).toBeLessThan(c.distance);
        const r = length(camPos(out)) / sunR(out.distance);
        expect(r).toBeGreaterThanOrEqual(SUN_CLEARANCE_RADII);
        expect(r).toBeLessThan(SUN_CLEARANCE_RADII * 1.01);
      }
    }
  });

  it("leaves every camera outside the Sun unchanged (same object)", () => {
    for (const c of [
      SYSTEM_VIEW,
      cam(0.3, sunwardDeg + 50, 20),
      cam(0.98, sunwardDeg + 180, 0),
      cam(0.98, sunwardDeg, 30),
      cam(MIN_DISTANCE_AU, sunwardDeg, 0),
      cam(MAX_DISTANCE_AU, sunwardDeg, 0),
    ]) {
      expect(keepOutOfSun(c, earthAu)).toBe(c);
    }
  });

  it("keeps every direction out of the Sun across the 0.6–1.2 AU zoom", () => {
    for (let az = -10; az <= 10; az += 1) {
      for (let d = 0.6; d <= 1.2; d += 0.01) {
        const out = keepOutOfSun(cam(d, sunwardDeg + az, az / 2), earthAu);
        expect(cameraInSun(out, earthAu)).toBe(false);
      }
    }
  });
});
