import { describe, expect, it } from "vitest";
import {
  DEG_PER_RAD,
  dot,
  length,
  sub,
  sunsetGeometry,
  sunVector,
  type Vec3,
} from "../../lib/astro";
import {
  crossingOf,
  dailyCircle,
  splitByHorizon,
  fallLine,
  insideWindow,
  onWindow,
  runHourAngleDeg,
  RUN_SPAN_DEG,
  slopeDeg,
  splitMotion,
  traceOnWindow,
  windowAngle,
  windowAt,
  WINDOW_DIST,
} from "./slopeGeometry";
import {
  eyeDistance,
  eyeOf,
  FLY_END,
  frontRuns,
  gentleEase,
  inFront,
  lookAzDeg,
  NEAR,
  poseAt,
  project,
  silhouette,
  spreadDeg,
  stageName,
  stageWeights,
  TRACE_START,
  WINDOWS_START,
} from "./slopeCamera";

const LATS = [0, 20, 40.7, 51, 59.3, 65];
const DECLS = [-23.44, -10, 0, 12, 23.44];

function crossing(lat: number, decl: number) {
  const c = crossingOf(lat, decl, sunsetGeometry(lat, decl));
  if (!c) throw new Error("no sunset");
  return c;
}

describe("crossing and fall line", () => {
  it("the crossing lies on the horizon at the sunset azimuth, moving downwards", () => {
    for (const lat of LATS) {
      for (const d of DECLS) {
        const c = crossing(lat, d);
        expect(c.p0[2]).toBeCloseTo(0, 9);
        expect(c.tPath[2]).toBeLessThan(0);
        const az = (Math.atan2(c.p0[0], c.p0[1]) * DEG_PER_RAD + 360) % 360;
        expect(az).toBeCloseTo(c.azDeg, 6);
      }
    }
  });

  it("is undefined in polar day and polar night", () => {
    expect(crossingOf(70, 23.44, sunsetGeometry(70, 23.44))).toBeUndefined();
    expect(crossingOf(70, -23.44, sunsetGeometry(70, -23.44))).toBeUndefined();
  });

  it("the fall line lies in the daily-circle plane and drops by 90° − φ", () => {
    for (const lat of LATS) {
      const fl = fallLine(lat);
      const pole: Vec3 = [0, Math.cos((lat * Math.PI) / 180), Math.sin((lat * Math.PI) / 180)];
      expect(dot(fl, pole)).toBeCloseTo(0, 12);
      expect(Math.asin(-fl[2]) * DEG_PER_RAD).toBeCloseTo(slopeDeg(lat), 9);
    }
  });

  it("splits the motion into down-the-slope and sideways parts that add up", () => {
    for (const lat of LATS) {
      for (const d of DECLS) {
        const c = crossing(lat, d);
        const s = splitMotion(lat, c.tPath);
        const sum = [0, 1, 2].map((i) => (s.down[i] ?? 0) + (s.side[i] ?? 0));
        sum.forEach((v, i) => expect(v).toBeCloseTo(c.tPath[i] ?? NaN, 9));
        expect(Math.abs(s.side[2])).toBe(0); // sideways is level
        // Height lost per unit of path = downShare · cos φ = sin γ.
        const g = sunsetGeometry(lat, d);
        if (g.state !== "ok") throw new Error();
        expect(Math.asin(s.downShare * Math.cos((lat * Math.PI) / 180)) * DEG_PER_RAD).toBeCloseTo(
          g.gammaDeg,
          6,
        );
      }
    }
  });

  it("has no sideways part at the equinox: straight down the fall line", () => {
    for (const lat of LATS) {
      const s = splitMotion(lat, crossing(lat, 0).tPath);
      expect(length(s.side)).toBeLessThan(1e-12);
      expect(s.downShare).toBeCloseTo(1, 12);
    }
    const summer = splitMotion(51, crossing(51, 23.44).tPath);
    expect(length(summer.side)).toBeGreaterThan(0.3);
  });
});

describe("stages", () => {
  it("names and weights the stages along the control", () => {
    expect(stageName(0)).toBe("side");
    expect(stageName(0.01)).toBe("fly");
    expect(stageName(0.4)).toBe("fly");
    expect(stageName(FLY_END)).toBe("observer");
    expect(stageName(1)).toBe("observer");
    const s0 = stageWeights(0);
    expect(s0).toMatchObject({ fly: 0, side: 1, discs: 0, windows: 0, trace: 0 });
    const s1 = stageWeights(1);
    expect(s1).toMatchObject({ fly: 1, side: 0, discs: 0, windows: 1, trace: 1 });
    expect(stageWeights(0.4).discs).toBeGreaterThan(0.5);
    expect(stageWeights(WINDOWS_START).windows).toBe(0);
    expect(stageWeights(FLY_END).fly).toBe(1);
    expect(stageWeights(TRACE_START)).toMatchObject({ windows: 1, trace: 0 });
    // The tilt mark is gone after a few steps.
    expect(stageWeights(0.1).side).toBe(0);
  });

  it("eases gently: never flat, roughly linear (task 0053)", () => {
    expect(gentleEase(0)).toBe(0);
    expect(gentleEase(1)).toBe(1);
    for (let i = 0; i < 100; i++) {
      const step = gentleEase((i + 1) / 100) - gentleEase(i / 100);
      expect(step).toBeGreaterThan(0.004);
      expect(step).toBeLessThan(0.0126);
    }
  });

  it("every slider step moves the picture (task 0053)", () => {
    // Screen positions of points on the sphere for the pose of a control value
    // (600 × 400 figure as drawn by render/sky.ts); a step must move one by ≥ 1 px.
    const pts: Vec3[] = [
      [0, 0, 1],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [-0.7, 0.3, 0.65],
      [-0.7, -0.3, 0.65],
    ];
    const screen = (view: number) => {
      const pose = poseAt(stageWeights(view).fly, 290, 10, 400 * 0.38, 300);
      return pts.map((v) => project(pose, v));
    };
    const steps = Math.round(FLY_END * 100);
    let prev = screen(0);
    for (let i = 1; i <= steps; i++) {
      const cur = screen(i / 100);
      let moved = 0;
      cur.forEach((q, k) => {
        const p = prev[k];
        if (q && p) moved = Math.max(moved, Math.hypot(q[0] - p[0], q[1] - p[1]));
      });
      expect(moved, `step ${String(i - 1)} → ${String(i)}`).toBeGreaterThan(1);
      prev = cur;
    }
    // After the flight the Suns run down to the horizon, step by step.
    for (let i = steps; i < 100; i++) {
      const a = stageWeights(i / 100);
      const b = stageWeights((i + 1) / 100);
      expect(b.trace - a.trace).toBeGreaterThan(0.03);
    }
  });

  it("looks between the crossings at the end, West without one", () => {
    expect(lookAzDeg([])).toBe(270);
    expect(lookAzDeg([270, 310])).toBe(290);
  });
});

describe("camera", () => {
  const sidePose = poseAt(0, 300, 10, 150, 300);

  it("side view: orthographic along the east–west line, both circles are lines of slope 90° − φ", () => {
    expect(sidePose.invDist).toBe(0);
    expect(eyeOf(sidePose)).toBeUndefined();
    expect(sidePose.f[0]).toBeCloseTo(-1, 12); // looking west
    for (const lat of LATS) {
      for (const d of DECLS) {
        const pts = [0, 50, 100, 150, 200, 250, 300].map((H) => {
          const q = project(sidePose, sunVector(lat, d, H));
          if (!q) throw new Error("hidden");
          return q;
        });
        const [a, b] = [pts[0], pts[3]];
        if (!a || !b) throw new Error();
        const slope = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * DEG_PER_RAD;
        const tilt = Math.min(Math.abs(slope), 180 - Math.abs(slope));
        if (Math.abs(lat) > 0) expect(tilt).toBeCloseTo(slopeDeg(lat), 6);
        // All points on one straight line.
        for (const p of pts) {
          const cr = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
          expect(Math.abs(cr)).toBeLessThan(1e-6);
        }
      }
    }
  });

  it("side view: North is on the right, the zenith up", () => {
    const n = project(sidePose, [0, 1, 0]);
    const z = project(sidePose, [0, 0, 1]);
    expect(n?.[0]).toBeCloseTo(150, 9);
    expect(z?.[1]).toBeCloseTo(-150, 9);
  });

  it("flies from far away to just behind the observer, looking at the crossings", () => {
    let last = Infinity;
    for (const fly of [0.05, 0.2, 0.4, 0.6, 0.8, 1]) {
      const dist = eyeDistance(poseAt(fly, 290, 10, 150, 300));
      expect(dist).toBeLessThan(last);
      last = dist;
    }
    expect(last).toBeLessThan(0.7);
    const end = poseAt(1, 290, 10, 150, 300);
    const eye = eyeOf(end);
    expect(eye?.[2]).toBeGreaterThan(0);
    // The end view faces azimuth 290°.
    const az = (Math.atan2(end.f[0], end.f[1]) * DEG_PER_RAD + 360) % 360;
    expect(az).toBeCloseTo(290, 6);
  });

  it("observer view: both crossings and their windows are on screen", () => {
    for (const [lat, d] of [
      [51, 23.44],
      [51, -23.44],
      [65, 23.44],
      [0, 23.44],
    ] as const) {
      const cs = [crossing(lat, 0), crossing(lat, d)];
      const az = cs.map((c) => c.azDeg);
      const pose = poseAt(1, lookAzDeg(az), spreadDeg(az), 150, 300);
      for (const c of cs) {
        const q = project(pose, c.p0);
        expect(q).not.toBeNull();
        expect(Math.abs(q?.[0] ?? Infinity)).toBeLessThan(300);
      }
    }
  });

  it("clips lines behind the eye at the near plane", () => {
    const pose = poseAt(1, 270, 10, 150, 300);
    const eye = eyeOf(pose);
    if (!eye) throw new Error();
    const behind: Vec3 = [2, 0, 0];
    const ahead: Vec3 = [-1, 0, 0];
    expect(inFront(pose, behind)).toBe(false);
    expect(project(pose, behind)).toBeNull();
    const runs = frontRuns(pose, [behind, ahead]);
    expect(runs).toHaveLength(1);
    const cut = runs[0]?.[0];
    if (!cut) throw new Error();
    expect(dot(sub(cut, eye), pose.f)).toBeCloseTo(NEAR, 9);
    // A fully visible line stays whole; a fully hidden one disappears.
    expect(frontRuns(pose, [ahead, [-1, 0.5, 0]])).toHaveLength(1);
    expect(frontRuns(pose, [behind, [2, 0.5, 0]])).toHaveLength(0);
  });

  it("outlines the sphere while the eye is outside it", () => {
    const ring = silhouette(sidePose);
    expect(ring).toBeDefined();
    for (const v of ring ?? []) expect(length(v)).toBeCloseTo(1, 9);
    expect(silhouette(poseAt(1, 270, 10, 150, 300))).toBeUndefined();
    const mid = poseAt(0.3, 270, 10, 150, 300);
    const eye = eyeOf(mid);
    if (!eye) throw new Error();
    for (const v of silhouette(mid) ?? []) expect(dot(sub(v, eye), v)).toBeCloseTo(0, 9);
  });
});

describe("windows and traces", () => {
  it("the crossing appears at the centre of its window, on the horizon line", () => {
    const c = crossing(51, 23.44);
    const w = windowAt(c.azDeg);
    const q = onWindow(w, c.p0);
    expect(q?.[0]).toBeCloseTo(0, 9);
    expect(q?.[1]).toBeCloseTo(0, 9);
    expect(onWindow(w, [-w.n[0], -w.n[1], 0])).toBeNull(); // behind the eye
  });

  it("the trace meets the horizon at γ from sunsetGeometry() (within 0.1°)", () => {
    for (const lat of LATS) {
      for (const d of DECLS) {
        const g = sunsetGeometry(lat, d);
        if (g.state !== "ok") continue;
        const c = crossing(lat, d);
        const w = windowAt(c.azDeg);
        expect(windowAngle(c, w).deg).toBeCloseTo(g.gammaDeg, 9);
        // The drawn trace itself, from two points just before the crossing.
        const a = onWindow(w, sunVector(lat, d, c.hourAngleDeg - 0.05));
        const b = onWindow(w, c.p0);
        if (!a || !b) throw new Error();
        const deg = Math.atan2(Math.abs(b[1] - a[1]), Math.abs(b[0] - a[0])) * DEG_PER_RAD;
        expect(Math.abs(deg - g.gammaDeg)).toBeLessThan(0.1);
        // It comes from above.
        expect(windowAngle(c, w).from[1]).toBeGreaterThan(0);
      }
    }
  });

  it("grows with the run and ends at the crossing", () => {
    const c = crossing(51, 23.44);
    const w = windowAt(c.azDeg);
    expect(runHourAngleDeg(c, 0)).toBeCloseTo(c.hourAngleDeg - RUN_SPAN_DEG, 9);
    expect(runHourAngleDeg(c, 1)).toBeCloseTo(c.hourAngleDeg, 9);
    const half = traceOnWindow(51, 23.44, c, w, 0.5);
    const full = traceOnWindow(51, 23.44, c, w, 1);
    expect(full.length).toBeGreaterThan(half.length);
    for (const p of full) expect(insideWindow(p)).toBe(true);
    const last = full[full.length - 1];
    expect(last?.[0]).toBeCloseTo(0, 6);
    expect(last?.[1]).toBeCloseTo(0, 6);
    expect(WINDOW_DIST).toBeLessThan(1); // between the eye and the sky
  });
});

describe("daily circle split at the horizon", () => {
  it("splits into joined runs above and below; all above at midnight sun", () => {
    const { above, below } = splitByHorizon(dailyCircle(51, 23.44, 1.5));
    expect(above.length).toBeGreaterThan(0);
    expect(below.length).toBeGreaterThan(0);
    const n = [...above, ...below].reduce((s, r) => s + r.length, 0);
    expect(n).toBeGreaterThan(241); // the crossing points are shared
    for (const r of above) for (const p of r.slice(0, -1)) expect(p[2]).toBeGreaterThanOrEqual(0);
    const polar = splitByHorizon(dailyCircle(70, 23.44, 1.5));
    expect(polar.below).toHaveLength(0);
    expect(splitByHorizon([])).toEqual({ above: [], below: [] });
  });
});
