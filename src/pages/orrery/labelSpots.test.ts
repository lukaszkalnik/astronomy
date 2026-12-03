import { describe, expect, it } from "vitest";
import { add, earthHeliocentricAu, observerFrame, RAD_PER_DEG, type Vec3 } from "../../lib/astro";
import { rectsOverlap } from "../../lib/labelLayout";
import { systemViewCamera } from "./camera";
import { placeLabels } from "./labelPlacement";
import {
  alongVisibleLine,
  angularRadiusPx,
  boxAlong,
  directionToPx,
  localDirection,
  compassLabelKey,
  distanceToLinePx,
  GRID_ALTITUDES_DEG,
  GRID_LABEL_GAP_PX,
  outsideBox,
  planetLabelKey,
  pointToPx,
  spaceLabelSpots,
  surfaceLabelSpots,
} from "./labelSpots";
import { viewPose } from "./pose";
import { scaleForCamera } from "./scale";
import { earthOrbitAu, moonOrbitAu, sceneLayout } from "./scene";
import { skyAt, starVisibility, toLocal } from "./sky";
import { createState } from "./state";
import { tourView } from "./tours";
import { orbitView, SURFACE_FOV_MAX_DEG, surfaceView, type ViewState } from "./view";

const VP = { w: 1000, h: 600 };
const SIZE = { w: 70, h: 15 };
const BOUNDS = { x: 0, y: 0, w: VP.w, h: VP.h };
const T = Date.UTC(2026, 2, 20, 12);
const LAT = 50.94;
const LON = 6.96;
const frame = observerFrame(T, LAT, LON);

function spaceSpots(view: ViewState, vp = VP) {
  const earth = earthHeliocentricAu(T);
  const pose = viewPose(view, earth, frame, 1.5);
  const sc = scaleForCamera(view.orbit);
  const layout = sceneLayout(T, sc);
  return spaceLabelSpots({
    pose,
    vp,
    sc,
    layout,
    observerUp: frame.up,
    earthOrbitAu: earthOrbitAu(T, 96),
    moonOrbitAu: moonOrbitAu(T, 72, sc).map((p) => add(layout.earthAu, p)),
    size: () => SIZE,
  });
}

describe("angularRadiusPx", () => {
  it("half the field of view fills half the height", () => {
    expect(angularRadiusPx(20 * RAD_PER_DEG, 40, 600)).toBeCloseTo(300, 6);
  });
});

describe("space labels (task 0030)", () => {
  it("whole system: bodies and orbits, no axis close-ups; placed labels never overlap", () => {
    const spots = spaceSpots(orbitView(systemViewCamera(VP.w / VP.h)));
    const keys = spots.requests.map((r) => r.key);
    expect(keys.slice(0, 3)).toEqual(["sun", "earth", "moon"]);
    expect(keys).toContain("earthOrbit");
    expect(keys).toContain("moonOrbit");
    expect(keys).not.toContain("terminator");
    const placed = placeLabels(spots.requests, spots.obstacles, spots.lines, BOUNDS);
    const boxes = [...placed.values()].filter((r) => r !== null);
    expect(boxes.length).toBeGreaterThanOrEqual(5);
    for (const [i, a] of boxes.entries()) {
      for (const b of boxes.slice(i + 1)) expect(rectsOverlap(a, b)).toBe(false);
      for (const o of spots.obstacles) expect(rectsOverlap(a, o.rect)).toBe(false);
    }
  });

  it("the Sun's label sits beside its disc", () => {
    const view = orbitView(systemViewCamera(VP.w / VP.h));
    const spots = spaceSpots(view);
    const sun = spots.requests.find((r) => r.key === "sun");
    const pose = viewPose(view, earthHeliocentricAu(T), frame, 1.5);
    const p = pointToPx(pose, [0, 0, 0], VP);
    const disc = spots.obstacles.find((o) => o.body === "sun")?.rect;
    expect(p && sun && disc).toBeTruthy();
    if (!p || !sun || !disc) return;
    expect(disc.x + disc.w / 2).toBeCloseTo(p[0], 6);
    expect(sun.candidates[0]?.x).toBeGreaterThan(disc.x + disc.w);
  });

  it("close to the Earth: axis, terminator on the Earth's disc and the observer", () => {
    const st = { ...createState(T, false), location: { latDeg: LAT, lonDeg: LON } };
    const spots = spaceSpots(tourView("day", st, VP.w / VP.h).view);
    const keys = spots.requests.map((r) => r.key);
    expect(keys).toEqual(expect.arrayContaining(["axis", "terminator"]));
    const disc = spots.obstacles.find((o) => o.body === "earth")?.rect;
    const term = spots.requests.find((r) => r.key === "terminator");
    expect(term?.onBody).toBe("earth");
    // The candidates surround a point on the Earth's disc.
    const c = term?.candidates[0];
    expect(disc && c).toBeTruthy();
    if (!disc || !c) return;
    const anchorX = c.x - 6;
    const anchorY = c.y + c.h / 2;
    expect(
      Math.hypot(anchorX - (disc.x + disc.w / 2), anchorY - (disc.y + disc.h / 2)),
    ).toBeLessThanOrEqual(disc.w / 2 + 1);
  });
});

describe("orbit labels (task 0036)", () => {
  it("outsideBox puts the box beyond the point, away from the centre", () => {
    const c: [number, number] = [100, 100];
    for (const p of [
      [160, 100],
      [40, 100],
      [100, 30],
      [140, 140],
    ] as [number, number][]) {
      const b = outsideBox(p, c, 6, SIZE);
      expect(b).not.toBeNull();
      if (!b) continue;
      const centre = [b.x + b.w / 2, b.y + b.h / 2] as const;
      // Every corner is farther from the orbit's centre than the point.
      const r = Math.hypot(p[0] - c[0], p[1] - c[1]);
      for (const [x, y] of [
        [b.x, b.y],
        [b.x + b.w, b.y],
        [b.x, b.y + b.h],
        [b.x + b.w, b.y + b.h],
      ] as const) {
        expect(Math.hypot(x - c[0], y - c[1])).toBeGreaterThan(r);
      }
      expect(Math.hypot(centre[0] - c[0], centre[1] - c[1])).toBeGreaterThan(r);
    }
    expect(outsideBox(c, c, 6, SIZE)).toBeNull();
  });

  it("distanceToLinePx measures to the nearest segment and skips gaps", () => {
    const line: ([number, number] | null)[] = [[0, 0], [10, 0], null, [20, 10], [20, 20]];
    expect(distanceToLinePx([5, 3], line)).toBeCloseTo(3, 9);
    expect(distanceToLinePx([15, 0], line)).toBeCloseTo(5, 9);
    expect(distanceToLinePx([25, 15], line)).toBeCloseTo(5, 9);
  });

  for (const vp of [VP, { w: 360, h: 420 }]) {
    it(`whole system ${vp.w} px: the Moon's orbit label sits nearer its own line than the Earth's orbit`, () => {
      const view = orbitView(systemViewCamera(vp.w / vp.h));
      const spots = spaceSpots(view, vp);
      const placed = placeLabels(spots.requests, spots.obstacles, spots.lines, {
        x: 0,
        y: 0,
        ...vp,
      });
      const box = placed.get("moonOrbit");
      // On a phone the small ellipse may have no unambiguous spot: then no label rather than a misleading one.
      if (vp.w >= 1000) expect(box).toBeTruthy();
      if (!box) return;
      const earth = earthHeliocentricAu(T);
      const pose = viewPose(view, earth, frame, 1.5);
      const sc = scaleForCamera(view.orbit);
      const layout = sceneLayout(T, sc);
      const proj = (pts: readonly Vec3[]) => pts.map((q) => pointToPx(pose, q, vp));
      const moonLine = proj(moonOrbitAu(T, 72, sc).map((p) => add(layout.earthAu, p)));
      const earthLine = proj(earthOrbitAu(T, 96));
      const c: [number, number] = [box.x + box.w / 2, box.y + box.h / 2];
      expect(distanceToLinePx(c, moonLine) + SIZE.h / 2).toBeLessThan(
        distanceToLinePx(c, earthLine),
      );
    });
  }

  it("close to the Earth the Earth's orbit still gets candidates where its line is on screen", () => {
    const st = { ...createState(T, false), location: { latDeg: LAT, lonDeg: LON } };
    const spots = spaceSpots(tourView("day", st, VP.w / VP.h).view);
    const req = spots.requests.find((r) => r.key === "earthOrbit");
    const earthLine = spots.lines.length;
    expect(earthLine).toBeGreaterThan(0);
    expect(req?.candidates.length ?? 0).toBeGreaterThan(0);
  });
});

describe("surface labels (task 0030)", () => {
  const look = (lookAzDeg: number) => ({ lookAzDeg, lookAltDeg: 15, fovDeg: 90 });
  function spots(lookAzDeg: number, t = T) {
    const frame = observerFrame(t, LAT, LON);
    const sky = skyAt(t, frame);
    const v = surfaceView({ distance: 0, azimuthDeg: 0, elevationDeg: 0 }, look(lookAzDeg));
    const pose = viewPose(v, earthHeliocentricAu(t), frame, 1.5);
    return surfaceLabelSpots({
      pose: {
        forward: toLocal(frame, pose.forward),
        up: toLocal(frame, pose.up),
        fovDeg: pose.fovDeg,
        stereo: pose.stereo,
      },
      vp: VP,
      sky,
      bodyScale: 1,
      horizonDipDeg: 0,
      starVisibility: starVisibility(sky.sun.altDeg),
      size: () => SIZE,
    });
  }
  const sky = skyAt(T, frame);

  it("labels the Sun when it is up and in view, first", () => {
    expect(sky.sun.altDeg).toBeGreaterThan(10);
    const s = spots(sky.sun.azDeg);
    expect(s.requests[0]?.key).toBe("skySun");
  });

  it("labels the compass points in view, main points first", () => {
    const s = spots(160);
    const keys = s.requests.map((r) => r.key);
    expect(keys).toContain(compassLabelKey("compassS"));
    expect(keys).not.toContain(compassLabelKey("compassN"));
    expect(keys.indexOf(compassLabelKey("compassS"))).toBeLessThan(
      keys.indexOf(compassLabelKey("compassSE")),
    );
  });

  it("labels a planet at night, after the Sun and Moon but before the compass points (task 0037)", () => {
    // Köln, 2026-11-30 18:00 UTC: Saturn 37° high in the SSE, the Sun 22° below the horizon.
    const night = Date.parse("2026-11-30T18:00Z");
    const keys = spots(152, night).requests.map((r) => r.key);
    expect(keys).toContain(planetLabelKey("saturn"));
    expect(keys).not.toContain(planetLabelKey("jupiter"));
    expect(keys.indexOf(planetLabelKey("saturn"))).toBeLessThan(
      keys.indexOf(compassLabelKey("compassS")),
    );
    // By day no planet is labelled.
    expect(spots(152).requests.some((r) => r.key.startsWith("planet."))).toBe(false);
  });

  it("puts compass points on the zenith side of the horizon, also where it curves over the top of a phone (task 0046)", () => {
    const vp = { w: 330, h: 400 };
    const v = surfaceView(
      { distance: 0, azimuthDeg: 0, elevationDeg: 0 },
      { lookAzDeg: 180, lookAltDeg: 68, fovDeg: SURFACE_FOV_MAX_DEG },
    );
    const pose = viewPose(v, earthHeliocentricAu(T), frame, vp.w / vp.h);
    const local = {
      forward: toLocal(frame, pose.forward),
      up: toLocal(frame, pose.up),
      fovDeg: pose.fovDeg,
      stereo: pose.stereo,
    };
    const sky = skyAt(T, frame);
    const s = surfaceLabelSpots({
      pose: local,
      vp,
      sky,
      bodyScale: 1,
      horizonDipDeg: 0,
      starVisibility: starVisibility(sky.sun.altDeg),
      size: () => SIZE,
    });
    const zenith = directionToPx(local, [0, 0, 1], vp) ?? [0, 0];
    const compass = s.requests.filter((r) => r.key.startsWith("compass."));
    // North-east (behind the observer) is in view near the top: its label goes below its point.
    expect(compass.map((r) => r.key)).toContain(compassLabelKey("compassNE"));
    for (const r of compass) {
      const az = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 }[
        r.key.replace("compass.compass", "") as "N"
      ];
      const p = directionToPx(local, localDirection(az, 0), vp) ?? [0, 0];
      const box = r.candidates[0] ?? { x: 0, y: 0, w: 0, h: 0 };
      const centre = [box.x + box.w / 2, box.y + box.h / 2] as const;
      const d = (q: readonly [number, number]) => Math.hypot(q[0] - zenith[0], q[1] - zenith[1]);
      expect(d(centre)).toBeLessThan(d(p));
    }
  });

  it("a compass point goes back above the horizon once that spot is free again (task 0046)", () => {
    // Pan towards the west: in one frame the spot above W is taken (here by a
    // box standing in for a planet's or a degree label), so W goes below …
    const key = compassLabelKey("compassW");
    const kept = new Map<string, string>();
    const place = (lookAzDeg: number, blockAbove: boolean) => {
      const s = spots(lookAzDeg);
      const w = s.requests.find((r) => r.key === key);
      const above = w?.candidates[0];
      const blockers = blockAbove && above ? [{ rect: above }] : [];
      return {
        above,
        box: placeLabels(s.requests, [...s.obstacles, ...blockers], s.lines, BOUNDS, kept).get(key),
      };
    };
    const first = place(250, true);
    expect(first.box).not.toEqual(first.above);
    expect(first.box).toEqual(spots(250).requests.find((r) => r.key === key)?.candidates[1]);
    // … and in the next frames, the spot above free again, W is back above the horizon.
    for (const az of [251, 252]) {
      const next = place(az, false);
      expect(next.box).toEqual(next.above);
    }
  });
});

describe("boxAlong", () => {
  it("puts the box next to the point in the given direction, its near edge the gap away", () => {
    expect(boxAlong([100, 100], [0, -1], 4, SIZE)).toEqual({ x: 65, y: 81, w: 70, h: 15 });
    expect(boxAlong([100, 100], [0, 1], 4, SIZE)).toEqual({ x: 65, y: 104, w: 70, h: 15 });
    expect(boxAlong([100, 100], [1, 0], 4, SIZE)).toEqual({ x: 104, y: 92.5, w: 70, h: 15 });
  });
});

describe("alongVisibleLine (task 0039)", () => {
  const vp = { w: 200, h: 100 };
  // A loop of 40 points; points 30 … 39 and 0 … 9 lie on a straight line across the view, the rest behind the camera.
  const loop = Array.from({ length: 40 }, (_, i): [number, number] | null => {
    const k = (i + 10) % 40; // 0 … 19 on the line
    return k < 20 ? [10 * k + 5, 50] : null;
  });

  it("spreads the points evenly along the part of the line in view, across index 0", () => {
    const pts = alongVisibleLine(loop, vp, 3);
    expect(pts).toHaveLength(3);
    expect(pts.map((p) => p[0])).toEqual([52.5, 100, 147.5]);
  });

  it("stays put when the samples slide along the line", () => {
    const slid = loop.map((p) => (p ? ([p[0] + 3, p[1]] as [number, number]) : p));
    const a = alongVisibleLine(loop, vp, 3);
    const b = alongVisibleLine(slid, vp, 3);
    a.forEach((p, i) => expect(Math.abs((b[i]?.[0] ?? 0) - p[0])).toBeLessThan(4));
  });
});

describe("degree labels in the wide view (tasks 0040, 0043)", () => {
  const PHONE = { w: 344, h: 400 };
  const LAPTOP = { w: 1000, h: 560 };
  function gridSpots(vp: { w: number; h: number }, lookAzDeg: number, lookAltDeg: number) {
    const frame = observerFrame(T, LAT, LON);
    const sky = skyAt(T, frame);
    const look = { lookAzDeg, lookAltDeg, fovDeg: SURFACE_FOV_MAX_DEG };
    const v = surfaceView({ distance: 0, azimuthDeg: 0, elevationDeg: 0 }, look);
    const pose = viewPose(v, earthHeliocentricAu(T), frame, vp.w / vp.h);
    return surfaceLabelSpots({
      pose: {
        forward: toLocal(frame, pose.forward),
        up: toLocal(frame, pose.up),
        fovDeg: pose.fovDeg,
        stereo: pose.stereo,
      },
      vp,
      sky,
      bodyScale: 1,
      horizonDipDeg: 0,
      starVisibility: starVisibility(sky.sun.altDeg),
      size: () => SIZE,
    });
  }
  /** Azimuth and the circle's point (the first candidate sits 4 px right of and 2 px above it). */
  function gridLabels(spots: ReturnType<typeof gridSpots>, altDeg: number) {
    return spots.requests
      .filter((r) => r.key.startsWith(`grid.${altDeg}.`))
      .map((r) => {
        const c = r.candidates[0];
        return {
          azDeg: Number(r.key.split(".")[2]),
          p: c ? [c.x - 4, c.y + 2 + c.h] : [NaN, NaN],
        };
      });
  }

  for (const [name, vp] of [
    ["phone", PHONE],
    ["laptop", LAPTOP],
  ] as const) {
    it(`${name}, looking straight up: each circle labelled once or twice, on opposite sides, apart`, () => {
      const spots = gridSpots(vp, 200, 90);
      for (const altDeg of GRID_ALTITUDES_DEG) {
        const labels = gridLabels(spots, altDeg);
        // The 60° ring on a phone is only ~80 px across: one label is enough there.
        const small = name === "phone" && altDeg === 60;
        expect(labels.map((l) => l.azDeg)).toEqual(small ? [180] : [180, 0]);
        const [a, b] = labels;
        if (b) {
          expect(Math.hypot(a!.p[0]! - b.p[0]!, a!.p[1]! - b.p[1]!)).toBeGreaterThanOrEqual(
            GRID_LABEL_GAP_PX,
          );
        }
      }
    });

    it(`${name}, looking up at 60°: at most two labels per circle, the first nearest the view's direction`, () => {
      const spots = gridSpots(vp, 100, 60);
      for (const altDeg of GRID_ALTITUDES_DEG) {
        const labels = gridLabels(spots, altDeg);
        expect(labels.length).toBeGreaterThan(0);
        expect(labels.length).toBeLessThanOrEqual(2);
        expect(labels[0]?.azDeg).toBe(90);
      }
    });

    it(`${name}, looking at the horizon: the first label in the view's direction, a second only right opposite`, () => {
      const spots = gridSpots(vp, 180, 15);
      for (const altDeg of GRID_ALTITUDES_DEG) {
        const [first, ...rest] = gridLabels(spots, altDeg).map((l) => l.azDeg);
        expect(first).toBe(180);
        expect(rest.length).toBeLessThanOrEqual(1);
        for (const az of rest) expect(az).toBe(0);
      }
    });
  }
});
