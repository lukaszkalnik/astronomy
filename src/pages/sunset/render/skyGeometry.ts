/** Camera and path helpers of the sky figure. */

import { cross, normalize, RAD_PER_DEG, scale, type Vec3 } from "../../../lib/astro";

/** Orthographic camera looking at the origin: forward, right and up unit vectors. */
export interface Camera {
  f: Vec3;
  r: Vec3;
  u: Vec3;
}

export function camera(azDeg: number, elDeg: number): Camera {
  const az = azDeg * RAD_PER_DEG;
  const el = elDeg * RAD_PER_DEG;
  const pos: Vec3 = [Math.cos(el) * Math.sin(az), Math.cos(el) * Math.cos(az), Math.sin(el)];
  const f = scale(pos, -1);
  const r = normalize(cross(f, [0, 0, 1]));
  const u = cross(r, f);
  return { f, r, u };
}

/** The runs of consecutive points above the horizon. */
export function visibleRuns(pts: Vec3[]): Vec3[][] {
  const runs: Vec3[][] = [];
  let run: Vec3[] = [];
  for (const v of pts) {
    if (v[2] >= 0) {
      run.push(v);
    } else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);
  return runs;
}

export function eachSegment(pts: Vec3[], fn: (a: Vec3, b: Vec3) => void): void {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (a && b) fn(a, b);
  }
}
