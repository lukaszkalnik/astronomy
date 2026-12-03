/**
 * The Earth's orbit as drawn near the camera (task 0046). Two things make a
 * close-up of the orbit look wrong, and both are handled here, pure and
 * unit-tested:
 *
 * 1. GPUs (at least SwiftShader and the owner's) drop a whole line segment
 *    that has one end behind the camera. The orbit is sampled once a day
 *    (2.6 million km apart); a camera a few hundred thousand km from the
 *    Earth sits between two samples, so the segment through the Earth
 *    vanished and only a stub far away was left. The loop is therefore cut
 *    where it passes behind the camera: what is drawn ends just in front of it.
 * 2. Seen from close by, the orbit runs away for hundreds of millions of km
 *    and piles up on the horizon of its plane – a sharp bend next to the
 *    Earth, then a flat line to the figure's edge. The line fades out with
 *    the distance from the camera, so only the part near the Earth shows.
 *    In views from farther out (whole system, "Earth close up") the fade
 *    starts beyond the orbit, so nothing changes there.
 */
import { add, dot, length, scale, sub, type Vec3 } from "../../lib/astro";

/** The fade starts at this many camera distances (to the view's target) from the camera … */
export const ORBIT_FADE_FROM = 10;
/** … and the line is gone at this many. */
export const ORBIT_FADE_TO = 30;
/**
 * The line ends this far in front of the camera (AU, ~1500 km): beyond the
 * near clipping plane (1e-6 AU), so the GPU keeps the last segment.
 */
export const ORBIT_MIN_AHEAD_AU = 1e-5;

/** Distances from the camera (AU) where the orbit starts to fade and where it is gone. */
export interface OrbitFade {
  fromAu: number;
  toAu: number;
}

/** The fade for a camera `distanceAu` from its target (orbit camera distance). */
export function orbitFade(distanceAu: number): OrbitFade {
  return { fromAu: ORBIT_FADE_FROM * distanceAu, toAu: ORBIT_FADE_TO * distanceAu };
}

/** Opacity (0 … 1) of the orbit at `distanceAu` from the camera: 1 up to the fade's start, smooth to 0 at its end. */
export function orbitAlpha(distanceAu: number, fade: OrbitFade): number {
  const t = Math.min(1, Math.max(0, (distanceAu - fade.fromAu) / (fade.toAu - fade.fromAu)));
  return 1 - t * t * (3 - 2 * t);
}

/** A point of the drawn line and its opacity. */
export interface LinePoint {
  p: Vec3;
  alpha: number;
}

/**
 * The parts of the closed loop `loop` (world frame, AU) in front of a camera
 * at `eye` looking along `forward` (unit), each an open polyline with its
 * points' opacity. A loop wholly in front comes back as one polyline that
 * ends where it starts; where the loop passes behind the camera it is cut
 * `minAheadAu` in front of it. A plane cuts a convex loop (an orbit) at most
 * twice, so there is then one part; other loops may give several.
 */
export function orbitInFront(
  loop: readonly Vec3[],
  eye: Vec3,
  forward: Vec3,
  fade: OrbitFade,
  minAheadAu = ORBIT_MIN_AHEAD_AU,
): LinePoint[][] {
  const n = loop.length;
  const point = (p: Vec3): LinePoint => ({ p, alpha: orbitAlpha(length(sub(p, eye)), fade) });
  const ahead = loop.map((p) => dot(sub(p, eye), forward));
  const isFront = (i: number): boolean => (ahead[i % n] ?? -Infinity) >= minAheadAu;
  if (n === 0) return [];
  if (ahead.every((_, i) => isFront(i))) return [[...loop, loop[0] ?? eye].map(point)];
  // Start just after a point behind the camera, so no part is split at the loop's seam.
  const back = ahead.findIndex((_, i) => !isFront(i));
  const parts: LinePoint[][] = [];
  let part: LinePoint[] | null = null;
  /** Where the segment a → b reaches `minAheadAu` in front of the camera. */
  const cut = (i: number, j: number): LinePoint => {
    const a = loop[i % n] ?? eye;
    const b = loop[j % n] ?? eye;
    const da = ahead[i % n] ?? 0;
    const db = ahead[j % n] ?? 0;
    return point(add(a, scale(sub(b, a), (minAheadAu - da) / (db - da))));
  };
  for (let k = 1; k <= n; k++) {
    const i = back + k;
    const p = loop[i % n] ?? eye;
    if (isFront(i)) {
      if (!part) part = [cut(i - 1, i)];
      part.push(point(p));
    } else if (part) {
      part.push(cut(i - 1, i));
      parts.push(part);
      part = null;
    }
  }
  return parts;
}
