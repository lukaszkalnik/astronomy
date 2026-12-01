import { describe, expect, it } from "vitest";
import { add, cross, normalize, RAD_PER_DEG, scale, type Vec3 } from "../../lib/astro";
import { localDirection } from "./labelSpots";
import {
  angleAtDistance,
  discRadiusPx,
  horizontalFovDeg,
  project,
  pxPerRadAtCentre,
  radialDistance,
  radialScale,
  STEREO_FROM_DEG,
  STEREO_FULL_DEG,
  stereoForFov,
  verticalFovDeg,
} from "./projection";
import { SURFACE_FOV_MAX_DEG } from "./view";

const FWD: Vec3 = [0, 1, 0];
const UP: Vec3 = [0, 0, 1];
const RIGHT: Vec3 = [1, 0, 0];
/** The figure on a 13" laptop (about 1100 × 640 CSS px) and on a 360 px phone held upright (344 × 400). */
const LAPTOP = 1100 / 640;
const PHONE = 344 / 400;

/** A direction θ (deg) off the centre (forward = +y), turned by φ (deg) from screen-right towards up. */
const dirAt = (thetaDeg: number, phiDeg = 0): Vec3 => {
  const t = thetaDeg * RAD_PER_DEG;
  const f = phiDeg * RAD_PER_DEG;
  return [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)];
};

describe("radialDistance and its inverse", () => {
  it("is the perspective tan θ at 0 and the stereographic 2 tan(θ/2) at 1", () => {
    for (const deg of [1, 20, 45, 80]) {
      const t = deg * RAD_PER_DEG;
      expect(radialDistance(t, 0)).toBeCloseTo(Math.tan(t), 12);
      expect(radialDistance(t, 1)).toBeCloseTo(2 * Math.tan(t / 2), 12);
    }
  });

  it("has the same scale at the centre for every blend (no jump while it changes)", () => {
    for (const p of [0, 0.3, 1]) {
      expect(radialDistance(1e-6, p) / 1e-6).toBeCloseTo(1, 9);
      expect(radialScale(0, p)).toBeCloseTo(1, 12);
    }
  });

  it("angleAtDistance undoes radialDistance", () => {
    for (const p of [0, 0.25, 0.6, 1]) {
      for (const deg of [0, 5, 30, 60, 85, 100, 130]) {
        const t = deg * RAD_PER_DEG;
        // Beyond the far point the projection is not defined.
        if (Math.cos(t) + p <= 0.02) continue;
        expect(angleAtDistance(radialDistance(t, p), p)).toBeCloseTo(t, 10);
      }
    }
  });

  it("radialScale is the derivative of radialDistance", () => {
    for (const p of [0, 0.5, 1]) {
      const t = 0.7;
      const h = 1e-6;
      const slope = (radialDistance(t + h, p) - radialDistance(t - h, p)) / (2 * h);
      expect(radialScale(t, p)).toBeCloseTo(slope, 6);
    }
  });
});

describe("fields of view", () => {
  it("converts across ↔ up and down both ways", () => {
    for (const p of [0, 0.5, 1]) {
      for (const aspect of [LAPTOP, PHONE]) {
        const v = verticalFovDeg(p === 0 ? 100 : 200, aspect, p);
        expect(horizontalFovDeg(v, aspect, p)).toBeCloseTo(p === 0 ? 100 : 200, 9);
      }
    }
    // Perspective, square view: the same both ways.
    expect(verticalFovDeg(60, 1, 0)).toBeCloseTo(60, 12);
  });

  it("blends from perspective to stereographic with the field of view", () => {
    expect(stereoForFov(STEREO_FROM_DEG)).toBe(0);
    expect(stereoForFov(10)).toBe(0);
    expect(stereoForFov(STEREO_FULL_DEG)).toBe(1);
    expect(stereoForFov(SURFACE_FOV_MAX_DEG)).toBe(1);
    expect(stereoForFov(65)).toBeCloseTo(0.5, 9);
  });
});

describe("project", () => {
  const pose = { forward: FWD, up: UP, fovDeg: 90, stereo: 1 };

  it("puts the centre in the middle, up up and right right", () => {
    expect(project(pose, [0, 3, 0], 2)).toEqual({ x: 0.5, y: 0.5 });
    expect(project(pose, dirAt(45, 90), 2)?.y).toBeCloseTo(0, 12);
    expect(project(pose, RIGHT, 2)?.x).toBeGreaterThan(0.5);
  });

  it("matches perspective at p = 0 and shows what lies behind a perspective camera at p = 1", () => {
    const persp = { ...pose, stereo: 0 };
    expect(project(persp, dirAt(45, 90), 2)?.y).toBeCloseTo(0, 12);
    expect(project(persp, dirAt(120), 2)).toBeNull();
    expect(project(pose, dirAt(120), 2)).not.toBeNull();
    // Only the point straight behind is never drawn.
    expect(project(pose, [0, -1, 0], 2)).toBeNull();
  });

  it("keeps a small disc round: its edge lies discRadiusPx from its centre in every direction", () => {
    const hPx = 600;
    const aspect = 1.5;
    const wide = { ...pose, fovDeg: verticalFovDeg(200, aspect, 1) };
    const centre = dirAt(70, 30);
    const r = 0.5 * RAD_PER_DEG;
    const c = project(wide, centre, aspect);
    expect(c).not.toBeNull();
    if (!c) return;
    const want = discRadiusPx(wide, centre, r, hPx);
    // Points half a degree from the centre, all round.
    const e1 = normalize(cross(centre, UP));
    const e2 = cross(e1, centre);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * Math.PI;
      const d = add(
        scale(centre, Math.cos(r)),
        add(scale(e1, Math.sin(r) * Math.cos(a)), scale(e2, Math.sin(r) * Math.sin(a))),
      );
      const q = project(wide, d, aspect);
      if (!q) throw new Error("not drawn");
      const px = Math.hypot((q.x - c.x) * hPx * aspect, (q.y - c.y) * hPx);
      expect(px / want).toBeCloseTo(1, 2);
    }
    // At the centre a disc is drawn at the centre's scale.
    expect(discRadiusPx(wide, FWD, r, hPx)).toBeCloseTo(r * pxPerRadAtCentre(wide, hPx), 9);
  });
});

describe("the widest view on the ground (task 0040)", () => {
  const inside = (s: { x: number; y: number } | null): boolean =>
    s !== null && s.x > 0 && s.x < 1 && s.y > 0 && s.y < 1;

  for (const [name, aspect] of [
    ["13-inch laptop", LAPTOP],
    ["upright 360 px phone", PHONE],
  ] as const) {
    it(`shows east, south and west on the horizon on a ${name}, looking south up to 60° high`, () => {
      for (const lookAltDeg of [0, 15, 30, 60]) {
        const pose = {
          forward: localDirection(180, lookAltDeg),
          up: localDirection(180, lookAltDeg + 90),
          fovDeg: verticalFovDeg(SURFACE_FOV_MAX_DEG, aspect, 1),
          stereo: 1,
        };
        for (const az of [90, 135, 180, 225, 270]) {
          expect(inside(project(pose, localDirection(az, 0), aspect))).toBe(true);
        }
      }
    });
  }
});
