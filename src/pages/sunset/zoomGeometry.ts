/**
 * Zoom of the sky figure from the Earth in space to the observer's sky
 * (task 0031). Pure functions in the observer's frame of the sky figure:
 * x = East, y = North, z = up, celestial sphere radius 1, observer at the origin.
 */

import { cross, dot, normalize, scale, type Vec3 } from "../../lib/astro";

/**
 * Earth radius in units of the drawn celestial sphere. Not to scale: the real
 * celestial sphere is infinitely far away; the sphere is drawn as a bubble
 * of half an Earth radius so both fit into one picture.
 */
export const EARTH_RADIUS = 2;
/** Centre of the Earth: straight below the observer. */
export const EARTH_CENTRE: Vec3 = [0, 0, -EARTH_RADIUS];

/** Visible half-size of the view at zoom 0 (whole Earth), in sphere radii. */
const VIEW_RADIUS_EARTH = 2.6;
/** Camera target at zoom 0: between the Earth's centre and the bubble on top. */
const TARGET_EARTH: Vec3 = [0, 0, -1.7];

/** 0 below `a`, 1 above `b`, smooth (cubic) in between. */
export function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export interface ZoomView {
  /** Half-size of the view in sphere radii (1 = today's sky view). */
  viewRadius: number;
  /** Point of the scene shown at the figure's centre. */
  target: Vec3;
}

/**
 * View for zoom `s` (0 = Earth in space, 1 = the observer's sky). The view
 * size shrinks logarithmically (constant zoom speed to the eye); the target
 * moves with it, so `s = 1` is exactly radius 1 around the observer.
 */
export function zoomView(s: number): ZoomView {
  const e = smoothstep(0, 1, s);
  const viewRadius = Math.exp((1 - e) * Math.log(VIEW_RADIUS_EARTH));
  const k = (viewRadius - 1) / (VIEW_RADIUS_EARTH - 1);
  return { viewRadius, target: k === 0 ? [0, 0, 0] : scale(TARGET_EARTH, k) };
}

/**
 * Extra camera turn in the Earth view: from the default sky camera (azimuth
 * 208°) to a view from the west (270°), so the observer's meridian – with the
 * Earth's axis, the latitude angle and the sunset side – faces the viewer.
 * Fades out while zooming in, so dragging works the same at every zoom.
 */
const EARTH_CAM_AZ_OFFSET_DEG = 62;
const EARTH_CAM_EL_OFFSET_DEG = -8;

/** Camera azimuth / elevation (degrees) at zoom `s` for the user's camera. */
export function zoomCamera(
  azDeg: number,
  elDeg: number,
  s: number,
): { azDeg: number; elDeg: number } {
  const k = 1 - smoothstep(0, 1, s);
  return { azDeg: azDeg + k * EARTH_CAM_AZ_OFFSET_DEG, elDeg: elDeg + k * EARTH_CAM_EL_OFFSET_DEG };
}

/** Opacity of each layer at zoom `s`. All are 0 or 1 at the two ends. */
export function zoomLayers(s: number): {
  /** The globe. */
  earth: number;
  /** Labels on the globe, sunlight rays and the scale note (they would clutter the sky). */
  earthLabels: number;
  /** Outline of the (enlarged) celestial sphere around the observer. */
  bubble: number;
  /** Sky labels and the γ close-up. */
  skyLabels: number;
  /** Compass letters on the horizon. */
  compass: number;
  /** Parts of the daily paths below the horizon (they would run into the Earth). */
  belowHorizon: number;
} {
  return {
    earth: 1 - smoothstep(0.55, 0.95, s),
    earthLabels: 1 - smoothstep(0.25, 0.55, s),
    bubble: 1 - smoothstep(0.6, 1, s),
    skyLabels: smoothstep(0.8, 1, s),
    compass: smoothstep(0.25, 0.6, s),
    belowHorizon: smoothstep(0.5, 1, s),
  };
}

/** Rate of the fly-to animation, 1/s (exponential approach). */
const FLY_RATE_PER_S = 2.6;
/** Closer than this, the fly-to animation snaps to its target. */
const FLY_SNAP = 0.003;

/** One frame of the fly-to animation from `s` towards `target`. */
export function flyStep(s: number, target: number, dtS: number): number {
  const next = s + (target - s) * (1 - Math.exp(-FLY_RATE_PER_S * dtS));
  return Math.abs(target - next) < FLY_SNAP ? target : next;
}

/** Points of a unit circle with normal `n`, as directions from its centre. */
export function circleDirs(n: Vec3, steps: number): Vec3[] {
  const [e1, e2] = basisPerpendicular(n);
  const out: Vec3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * 2 * Math.PI;
    out.push(add(scale(e1, Math.cos(t)), scale(e2, Math.sin(t))));
  }
  return out;
}

/** Two unit vectors perpendicular to `n` and to each other. */
export function basisPerpendicular(n: Vec3): [Vec3, Vec3] {
  const nn = normalize(n);
  const helper: Vec3 = Math.abs(nn[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const e1 = normalize(cross(helper, nn));
  return [e1, cross(nn, e1)];
}

export type NightOutline =
  /** The camera looks at the day side only. */
  | { kind: "none" }
  /** The camera looks at the night side only: the whole disc is dark. */
  | { kind: "full" }
  /** Outline of the visible night part, as unit directions from the Earth's centre. */
  | { kind: "part"; dirs: Vec3[] };

/**
 * Outline of the night side as seen by an orthographic camera looking along
 * `forward`, with the Sun in direction `sun`: the front half of the day/night
 * line (terminator) and the night half of the Earth's outline (limb). Both
 * meet at the two points that lie on the limb and on the terminator.
 */
export function nightOutline(sun: Vec3, forward: Vec3, steps = 48): NightOutline {
  const u = normalize(sun);
  const toCam = scale(normalize(forward), -1);
  const c = cross(u, toCam);
  if (Math.hypot(...c) < 1e-6) return dot(u, toCam) > 0 ? { kind: "none" } : { kind: "full" };
  const a = normalize(c);
  // Terminator: circle ⊥ u through ±a; its front half bulges towards the camera.
  let b = cross(u, a);
  if (dot(b, toCam) < 0) b = scale(b, -1);
  // Limb: circle ⊥ toCam through ±a; its night half points away from the Sun.
  let l = cross(toCam, a);
  if (dot(l, u) > 0) l = scale(l, -1);
  const dirs: Vec3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI;
    dirs.push(add(scale(a, Math.cos(t)), scale(b, Math.sin(t))));
  }
  for (let i = 1; i < steps; i++) {
    const t = (i / steps) * Math.PI;
    dirs.push(add(scale(a, -Math.cos(t)), scale(l, Math.sin(t))));
  }
  return { kind: "part", dirs };
}

export function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

/**
 * True if the point `p` (on or outside the globe) is hidden behind the globe
 * for an orthographic camera looking along −`toCam`: the line from `p`
 * towards the camera passes through the globe. Exact for a sphere, so the
 * Earth view needs no depth buffer.
 */
export function hiddenByGlobe(p: Vec3, toCam: Vec3): boolean {
  const rel = add(p, scale(EARTH_CENTRE, -1));
  const b = dot(rel, toCam);
  const c = dot(rel, rel) - EARTH_RADIUS * EARTH_RADIUS;
  if (c <= 1e-9) return b < 0; // on the surface: the back hemisphere
  return b < 0 && b * b >= c;
}

export interface SunRay {
  /** Start, far out towards the Sun, and end on the lit surface. */
  start: Vec3;
  end: Vec3;
  /** Whether the end on the surface faces the camera (arrow head drawn). */
  endVisible: boolean;
}

/** Offsets of the rays across the beam: (across, towards the camera), Earth radii. */
const RAY_OFFSETS: readonly (readonly [number, number])[] = [
  [-0.6, 0.25],
  [0, 0.55],
  [0.6, 0.25],
];
/** Length of a ray beyond the surface, Earth radii (shortened on screen if needed). */
export const RAY_LEN = 1.5;
/** Rays nearly along the line of sight would be dots: none above this |cos|. */
const RAY_MAX_VIEW_COS = 0.9;

/**
 * Parallel sunlight rays ending on the lit side, spread over the part of it
 * that faces the camera (so they hit visible ground whenever there is some).
 * The middle ray (index 1) carries the label.
 */
export function sunRays(sun: Vec3, toCam: Vec3): SunRay[] {
  const u = normalize(sun);
  const v = normalize(toCam);
  if (Math.abs(dot(u, v)) > RAY_MAX_VIEW_COS) return [];
  const across = normalize(cross(u, v));
  const towards = normalize(add(v, scale(u, -dot(u, v))));
  return RAY_OFFSETS.map(([a, t]) => {
    const off = scale(add(scale(across, a), scale(towards, t)), EARTH_RADIUS);
    const depth = Math.sqrt(EARTH_RADIUS ** 2 - dot(off, off));
    const end = add(add(EARTH_CENTRE, off), scale(u, depth));
    return {
      start: add(end, scale(u, RAY_LEN * EARTH_RADIUS)),
      end,
      endVisible: !hiddenByGlobe(end, v),
    };
  });
}
