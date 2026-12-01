import { describe, expect, it } from "vitest";
import {
  cross,
  dot,
  earthHeliocentricAu,
  length,
  normalize,
  observerFrame,
  sub,
  type Vec3,
} from "../../lib/astro";
import { cameraOffsetWorld, FOV_DEG, MIN_DISTANCE_AU, SYSTEM_VIEW } from "./camera";
import {
  angleBetweenDeg,
  blendFrames,
  DESCENT_END_ALTITUDE_AU,
  DESCENT_HFOV_MAX_DEG,
  DESCENT_VFOV_MAX_DEG,
  FADE_END,
  FADE_START,
  levelUp,
  horizonDipDeg,
  horizontalDirection,
  projectDirection,
  rotateAbout,
  viewPose,
} from "./pose";
import { horizontalFovDeg, stereoForFov } from "./projection";
import { EARTH_RADIUS_AU } from "./scale";
import {
  clampView,
  orbitView,
  SURFACE_FOV_MAX_DEG,
  surfaceView,
  type SurfaceLook,
  type ViewState,
} from "./view";

/** An upright phone's figure (width / height). */
const PHONE = 344 / 400;

const tMs = Date.parse("2026-12-21T19:30Z");
const earth = earthHeliocentricAu(tMs);
const frame = observerFrame(tMs, 50.94, 6.96);
const LOOK: SurfaceLook = { lookAzDeg: 135, lookAltDeg: 20, fovDeg: 60 };
const orbit = { distance: MIN_DISTANCE_AU, azimuthDeg: -40, elevationDeg: 15 };
const at = (descent: number): ViewState => clampView({ orbit, descent, look: LOOK });

function expectUnit(v: Vec3): void {
  expect(length(v)).toBeCloseTo(1, 9);
}

describe("viewPose: orbit camera", () => {
  it("looks from the orbit position at the target, ecliptic north up", () => {
    const p = viewPose(orbitView(orbit), earth, frame, 1.5);
    const off = cameraOffsetWorld(orbit);
    expect(length(sub(sub(p.positionAu, earth), off))).toBeLessThan(1e-15);
    expect(dot(p.forward, normalize(cameraOffsetWorld(orbit)))).toBeCloseTo(-1, 12);
    expect(dot(p.up, p.forward)).toBeCloseTo(0, 12);
    expect(p.up[2]).toBeGreaterThan(0);
    expect(p.fovDeg).toBe(FOV_DEG);
    expect(p.skyFade).toBe(0);
    expect(p.altitudeAu).toBeCloseTo(MIN_DISTANCE_AU - EARTH_RADIUS_AU, 12);
  });

  it("circles the Sun in the system view", () => {
    const p = viewPose(orbitView(SYSTEM_VIEW), earth, frame, 1.5);
    expect(length(p.positionAu)).toBeCloseTo(SYSTEM_VIEW.distance, 9);
  });
});

describe("horizon dip (task 0036)", () => {
  it("is 0 on the ground and about 3.2° from 10 km (no refraction)", () => {
    expect(horizonDipDeg(0)).toBe(0);
    expect(horizonDipDeg(-1)).toBe(0);
    expect(horizonDipDeg(DESCENT_END_ALTITUDE_AU)).toBeCloseTo(3.21, 2);
  });

  it("matches the limb while the surface scene fades in, then rises to the level", () => {
    for (let i = 0; i <= 100; i++) {
      const d = i / 100;
      const p = viewPose(at(d), earth, frame, 1.5);
      if (d <= FADE_END) expect(p.horizonDipDeg).toBeCloseTo(horizonDipDeg(p.altitudeAu), 9);
    }
    expect(viewPose(at(FADE_END), earth, frame, 1.5).skyFade).toBe(1);
    expect(viewPose(at(1), earth, frame, 1.5).horizonDipDeg).toBe(0);
    const o = viewPose(orbitView(orbit), earth, frame, 1.5);
    expect(o.horizonDipDeg).toBeCloseTo(horizonDipDeg(o.altitudeAu), 9);
  });
});

describe("viewPose: descent", () => {
  it("is continuous: descent 0⁺ equals the orbit camera", () => {
    const a = viewPose(orbitView(orbit), earth, frame, 1.5);
    const b = viewPose(at(1e-9), earth, frame, 1.5);
    expect(length(sub(a.positionAu, b.positionAu))).toBeLessThan(1e-12);
    expect(angleBetweenDeg(a.forward, b.forward)).toBeLessThan(1e-5);
    expect(angleBetweenDeg(a.up, b.up)).toBeLessThan(1e-5);
  });

  it("ends above the observer, 10 km up, looking as the look says", () => {
    const p = viewPose(surfaceView(orbit, LOOK), earth, frame, 1.5);
    const fromCentre = sub(p.positionAu, earth);
    expect(angleBetweenDeg(fromCentre, frame.up)).toBeLessThan(1e-5);
    expect(p.altitudeAu).toBeCloseTo(DESCENT_END_ALTITUDE_AU, 15);
    expect(angleBetweenDeg(p.forward, horizontalDirection(frame, 135, 20))).toBeLessThan(1e-5);
    expect(angleBetweenDeg(p.up, horizontalDirection(frame, 135, 110))).toBeLessThan(1e-5);
    expect(p.hFovDeg).toBeCloseTo(60, 9);
    expect(horizontalFovDeg(p.fovDeg, 1.5, p.stereo)).toBeCloseTo(60, 9);
    expect(p.stereo).toBeCloseTo(stereoForFov(60), 12);
    expect(p.skyFade).toBe(1);
  });

  it("moves smoothly: no jumps, orthonormal frames, always outside the Earth", () => {
    let prev = viewPose(at(0), earth, frame, 1.5);
    for (let i = 1; i <= 200; i++) {
      const p = viewPose(at(i / 200), earth, frame, 1.5);
      expectUnit(p.forward);
      expectUnit(p.up);
      expect(Math.abs(dot(p.forward, p.up))).toBeLessThan(1e-9);
      expect(length(sub(p.positionAu, earth))).toBeGreaterThan(EARTH_RADIUS_AU);
      expect(angleBetweenDeg(p.forward, prev.forward)).toBeLessThan(5);
      expect(angleBetweenDeg(p.up, prev.up)).toBeLessThan(5);
      expect(p.altitudeAu).toBeLessThan(prev.altitudeAu);
      expect(p.skyFade).toBeGreaterThanOrEqual(prev.skyFade);
      expect(Math.abs(p.horizonDipDeg - prev.horizonDipDeg)).toBeLessThan(1.5);
      prev = p;
    }
  });

  it("copes with the observer exactly opposite the camera and a look at the zenith", () => {
    // Put the orbit camera above the observer's antipode.
    const [x, y, z] = frame.up;
    const anti = {
      distance: MIN_DISTANCE_AU,
      azimuthDeg: (Math.atan2(-y, -x) * 180) / Math.PI,
      elevationDeg: (Math.asin(-z) * 180) / Math.PI,
    };
    expect(angleBetweenDeg(cameraOffsetWorld(anti), frame.up)).toBeCloseTo(180, 6);
    const f2 = frame;
    for (const look of [LOOK, { ...LOOK, lookAltDeg: 90 }]) {
      for (const d of [0.3, 0.7, 1]) {
        const p = viewPose(clampView({ orbit: anti, descent: d, look }), earth, f2, 1.5);
        for (const x of [...p.positionAu, ...p.forward, ...p.up])
          expect(Number.isFinite(x)).toBe(true);
        expectUnit(p.up);
      }
    }
  });
});

describe("viewPose: level horizon and projection (task 0040)", () => {
  /** How far screen-right tilts out of the horizontal plane, deg (0 = level horizon). */
  const rollDeg = (p: { forward: Vec3; up: Vec3 }): number =>
    (Math.asin(Math.abs(dot(cross(p.forward, p.up), frame.up))) * 180) / Math.PI;

  it("never rolls once the sky shows, from any side of the Earth", () => {
    const [x, y, z] = frame.up;
    const sides = [
      orbit,
      { ...orbit, azimuthDeg: 120, elevationDeg: -30 },
      {
        distance: MIN_DISTANCE_AU,
        azimuthDeg: (Math.atan2(-y, -x) * 180) / Math.PI + 20,
        elevationDeg: (Math.asin(-z) * 180) / Math.PI,
      },
    ];
    for (const o of sides) {
      for (let i = 0; i <= 100; i++) {
        const d = FADE_START + ((1 - FADE_START) * i) / 100;
        const p = viewPose(clampView({ orbit: o, descent: d, look: LOOK }), earth, frame, 1.5);
        expect(rollDeg(p)).toBeLessThan(1e-6);
      }
    }
  });

  it("levelUp turns screen-up to the zenith's side, or leaves it when looking straight up", () => {
    const f: Vec3 = [0, 1, 0];
    const tilted = normalize([0.5, 0, 1]);
    const lvl = levelUp(f, tilted, [0, 0, 1], 1);
    expect(lvl[0]).toBeCloseTo(0, 12);
    expect(lvl[2]).toBeCloseTo(1, 12);
    expect(levelUp(f, tilted, [0, 0, 1], 0)).toBe(tilted);
    expect(levelUp([0, 0, 1], [0, 1, 0], [0, 0, 1], 1)).toEqual([0, 1, 0]);
  });

  it("stays perspective while the space scene shows, then opens to the look's view", () => {
    const wide = { ...LOOK, fovDeg: SURFACE_FOV_MAX_DEG };
    let prev = viewPose(clampView({ orbit, descent: 0, look: wide }), earth, frame, PHONE);
    for (let i = 1; i <= 400; i++) {
      const d = i / 400;
      const p = viewPose(clampView({ orbit, descent: d, look: wide }), earth, frame, PHONE);
      if (p.skyFade < 1) expect(p.stereo).toBe(0);
      if (p.stereo === 0) {
        expect(p.hFovDeg).toBeLessThanOrEqual(DESCENT_HFOV_MAX_DEG + 1e-9);
        expect(p.fovDeg).toBeLessThanOrEqual(DESCENT_VFOV_MAX_DEG + 1e-9);
      }
      expect(p.stereo).toBeGreaterThanOrEqual(prev.stereo);
      // No jumps in the field of view (the descent is 400 steps here).
      expect(Math.abs(p.hFovDeg - prev.hFovDeg)).toBeLessThan(7);
      expect(Number.isFinite(p.fovDeg)).toBe(true);
      prev = p;
    }
    expect(prev.hFovDeg).toBeCloseTo(SURFACE_FOV_MAX_DEG, 9);
    expect(prev.stereo).toBe(1);
  });
});

describe("helpers", () => {
  it("rotateAbout turns a vector about an axis", () => {
    const r = rotateAbout([1, 0, 0], [0, 0, 1], Math.PI / 2);
    expect(r[0]).toBeCloseTo(0, 12);
    expect(r[1]).toBeCloseTo(1, 12);
  });

  it("blendFrames keeps the ends and stays orthonormal", () => {
    const a = { forward: [0, 0, -1] as Vec3, up: [0, 1, 0] as Vec3 };
    const b = { forward: [1, 0, 0] as Vec3, up: [0, 0, 1] as Vec3 };
    expect(blendFrames(a, b, 0)).toBe(a);
    expect(blendFrames(a, b, 1)).toBe(b);
    for (const t of [0.1, 0.5, 0.9]) {
      const m = blendFrames(a, b, t);
      expectUnit(m.forward);
      expect(dot(m.forward, m.up)).toBeCloseTo(0, 12);
    }
    // Half of a 180° turn about the up axis (forward reversed): a quarter turn.
    const c = { forward: [0, 0, 1] as Vec3, up: [0, 1, 0] as Vec3 };
    const h = blendFrames(a, c, 0.5);
    expect(Math.abs(h.forward[0])).toBeCloseTo(1, 9);
    expect(h.up[1]).toBeCloseTo(1, 9);
  });

  it("projectDirection: centre, up is up, right is right, behind is null", () => {
    const pose = { forward: [0, 1, 0] as Vec3, up: [0, 0, 1] as Vec3, fovDeg: 90 };
    expect(projectDirection(pose, [0, 5, 0], 2)).toEqual({ x: 0.5, y: 0.5 });
    // 45° up with a 90° view: the top edge.
    expect(projectDirection(pose, [0, 1, 1], 2)?.y).toBeCloseTo(0, 12);
    const right = cross(pose.forward, pose.up);
    expect(projectDirection(pose, [right[0] + 0, 1, 0], 2)?.x).toBeCloseTo(0.75, 12);
    expect(projectDirection(pose, [0, -1, 0], 2)).toBeNull();
  });
});
