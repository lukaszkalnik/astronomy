/**
 * The whole camera of the 3D model (task 0029): the orbit camera of task
 * 0028 (camera.ts), the descent to the observer on the Earth's surface, and
 * the observer's look (direction and field of view). Zooming is one
 * continuous coordinate, `zoomDepth`: first the orbit distance shrinks down
 * to a few Earth radii, then the camera descends to the observer, then the
 * field of view narrows – and zooming out runs the same path back. Pure and
 * unit-tested; the descent's camera pose is in pose.ts.
 */
import { normDeg, wrapDeg180 } from "../../lib/astro";
import {
  cameraAfterKey,
  clampCamera,
  interpolateCamera,
  KEY_TURN_DEG,
  KEY_ZOOM_FACTOR,
  MAX_DISTANCE_AU,
  MIN_DISTANCE_AU,
  smoothstep,
} from "./camera";
import type { OrbitCamera } from "./state";

/** Where the observer looks and how wide (surface view). */
export interface SurfaceLook {
  /** Azimuth of the view's centre, deg from North, clockwise, [0, 360). */
  lookAzDeg: number;
  /** Altitude of the view's centre above the horizon, deg. */
  lookAltDeg: number;
  /**
   * Field of view across the figure (left to right edge through the centre),
   * deg – across, so the widest view shows east through south to west on a
   * wide laptop figure and on an upright phone alike (task 0040).
   */
  fovDeg: number;
}

export interface ViewState {
  /** The orbit camera (task 0028); at its closest distance while `descent` > 0. */
  orbit: OrbitCamera;
  /** Descent to the observer: 0 = orbit camera, 1 = standing on the surface. */
  descent: number;
  /** The observer's look; used while `descent` > 0. */
  look: SurfaceLook;
}

/**
 * Widest field of view on the surface (deg, across) – the view on landing:
 * stereographic (projection.ts), a little more than the half circle, so the
 * east and west points of the horizon stay inside the figure when looking up.
 */
export const SURFACE_FOV_MAX_DEG = 200;
/** Narrowest field of view (deg, across): the Moon then fills about a quarter of the figure's width. */
export const SURFACE_FOV_MIN_DEG = 2;
/** Lowest and highest look altitude (deg): a little below the horizon … the zenith. */
export const LOOK_ALT_MIN_DEG = -10;
export const LOOK_ALT_MAX_DEG = 90;
/**
 * Zoom needed for the whole descent, in e-folds (factor e^2 ≈ 7.4): about
 * 13 wheel notches, 5 presses of `+`, or one wide pinch.
 */
export const DESCENT_ZOOM_E = 2;

/** Zoom depth at which the orbit camera reaches its closest distance. */
const ORBIT_DEPTH = Math.log(MAX_DISTANCE_AU / MIN_DISTANCE_AU);
/** Zoom depth on landing (descent complete, widest field of view). */
const SURFACE_DEPTH = ORBIT_DEPTH + DESCENT_ZOOM_E;
/** Deepest zoom (narrowest field of view on the surface). */
export const MAX_ZOOM_DEPTH = SURFACE_DEPTH + Math.log(SURFACE_FOV_MAX_DEG / SURFACE_FOV_MIN_DEG);

/** The default look (before the visitor first lands): towards the south, a little up. */
export const DEFAULT_LOOK: SurfaceLook = {
  lookAzDeg: 180,
  lookAltDeg: 15,
  fovDeg: SURFACE_FOV_MAX_DEG,
};

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));

/** A look within its limits (non-finite values fall back to the default look). */
export function clampLook(look: SurfaceLook): SurfaceLook {
  return {
    lookAzDeg: Number.isFinite(look.lookAzDeg) ? normDeg(look.lookAzDeg) : DEFAULT_LOOK.lookAzDeg,
    lookAltDeg: Number.isFinite(look.lookAltDeg)
      ? clamp(look.lookAltDeg, LOOK_ALT_MIN_DEG, LOOK_ALT_MAX_DEG)
      : DEFAULT_LOOK.lookAltDeg,
    fovDeg: Number.isFinite(look.fovDeg)
      ? clamp(look.fovDeg, SURFACE_FOV_MIN_DEG, SURFACE_FOV_MAX_DEG)
      : DEFAULT_LOOK.fovDeg,
  };
}

/**
 * A view within its limits: orbit camera clamped (camera.ts), descent in
 * [0, 1] (NaN → 0), look clamped. While descending (descent < 1) the field
 * of view is the widest; during the descent the orbit camera is at its closest.
 */
export function clampView(v: ViewState): ViewState {
  const descent = v.descent > 0 ? Math.min(v.descent, 1) : 0;
  const orbit = clampCamera(descent > 0 ? { ...v.orbit, distance: MIN_DISTANCE_AU } : v.orbit);
  const look = clampLook(v.look);
  return {
    orbit,
    descent,
    look: descent < 1 ? { ...look, fovDeg: SURFACE_FOV_MAX_DEG } : look,
  };
}

/** An orbit view (no descent) with the default look. */
export function orbitView(orbit: OrbitCamera, look: SurfaceLook = DEFAULT_LOOK): ViewState {
  return clampView({ orbit, descent: 0, look });
}

/** Standing on the surface, looking as `look` says (the orbit camera kept for zooming out). */
export function surfaceView(orbit: OrbitCamera, look: SurfaceLook): ViewState {
  return clampView({ orbit, descent: 1, look });
}

/** Whether the view is standing on the surface (descent complete). */
export function onSurface(v: ViewState): boolean {
  return v.descent >= 1;
}

/** How far the view is zoomed in along the one zoom path: 0 (farthest) … MAX_ZOOM_DEPTH. */
export function zoomDepth(v: ViewState): number {
  if (!(v.descent > 0)) return Math.log(MAX_DISTANCE_AU / v.orbit.distance);
  if (v.descent < 1) return ORBIT_DEPTH + v.descent * DESCENT_ZOOM_E;
  return SURFACE_DEPTH + Math.log(SURFACE_FOV_MAX_DEG / v.look.fovDeg);
}

/**
 * The view at zoom depth `depth`, keeping the directions of `v`. Starting a
 * descent from the orbit camera, the observer looks as `landing` says (e.g.
 * towards the Sun or the Moon, see sky.ts).
 */
export function viewAtDepth(v: ViewState, depth: number, landing: SurfaceLook): ViewState {
  const d = clamp(depth, 0, MAX_ZOOM_DEPTH);
  if (d <= ORBIT_DEPTH) {
    return clampView({
      ...v,
      orbit: { ...v.orbit, distance: MAX_DISTANCE_AU * Math.exp(-d) },
      descent: 0,
    });
  }
  const look = v.descent > 0 ? v.look : landing;
  if (d < SURFACE_DEPTH) {
    return clampView({ ...v, descent: (d - ORBIT_DEPTH) / DESCENT_ZOOM_E, look });
  }
  return clampView({
    ...v,
    descent: 1,
    look: { ...look, fovDeg: SURFACE_FOV_MAX_DEG * Math.exp(-(d - SURFACE_DEPTH)) },
  });
}

/**
 * The view after zooming by `factor` (< 1 zooms in: the distance, or the
 * field of view, times `factor`; during the descent the same factor moves
 * the camera down or up). `landing`: see `viewAtDepth`.
 */
export function zoomView(v: ViewState, factor: number, landing: SurfaceLook): ViewState {
  if (!(factor > 0) || factor === 1) return v;
  return viewAtDepth(v, zoomDepth(v) - Math.log(factor), landing);
}

/**
 * Zooming out on the ground (task 0039) first only pulls against it: this
 * much zoom (e-folds, ≈ 5 wheel notches, or a small pinch) builds up before
 * the camera takes off, so a little too much zoom does not throw the
 * visitor off the surface. A pull that stops short springs back (cameraRig.ts).
 */
export const TAKE_OFF_PULL_E = 0.75;

/**
 * `zoomView` with the detent at the ground: on the surface, zoom out past
 * the widest view goes into `pull` (e-folds) until it reaches
 * `TAKE_OFF_PULL_E`; only the zoom beyond that lifts the camera. Zooming in
 * first releases the pull. Returns the view and the pull now.
 */
export function zoomWithDetent(
  v: ViewState,
  factor: number,
  landing: SurfaceLook,
  pull: number,
): { view: ViewState; pull: number } {
  if (!(factor > 0) || factor === 1) return { view: v, pull };
  if (!onSurface(v)) return { view: zoomView(v, factor, landing), pull: 0 };
  const target = zoomDepth(v) - Math.log(factor) - pull;
  if (target >= SURFACE_DEPTH) return { view: viewAtDepth(v, target, landing), pull: 0 };
  const total = SURFACE_DEPTH - target;
  if (total <= TAKE_OFF_PULL_E) {
    return { view: viewAtDepth(v, SURFACE_DEPTH, landing), pull: total };
  }
  return { view: viewAtDepth(v, SURFACE_DEPTH - (total - TAKE_OFF_PULL_E), landing), pull: 0 };
}

/**
 * The look after a drag of (`dxPx`, `dyPx`) on a view showing `degPerPx`
 * at its centre (projection.ts): the sky follows the finger (drag right →
 * look further left, drag down → look higher).
 */
export function lookAfterDrag(
  look: SurfaceLook,
  dxPx: number,
  dyPx: number,
  degPerPx: number,
): SurfaceLook {
  return clampLook({
    ...look,
    lookAzDeg: look.lookAzDeg - dxPx * degPerPx,
    lookAltDeg: look.lookAltDeg + dyPx * degPerPx,
  });
}

/**
 * The view after a key press on the focused figure, or null for any other
 * key. `+` / `−` zoom along the whole path (into the descent and back).
 * Arrows: in orbit as camera.ts says; on the way down and on the surface they
 * turn the look (← left, ↑ up) by 5°, less when zoomed in (an eighth of the view).
 */
export function viewAfterKey(v: ViewState, key: string, landing: SurfaceLook): ViewState | null {
  switch (key) {
    case "+":
    case "=":
      return zoomView(v, 1 / KEY_ZOOM_FACTOR, landing);
    case "-":
    case "−":
      return zoomView(v, KEY_ZOOM_FACTOR, landing);
  }
  if (v.descent === 0) {
    const orbit = cameraAfterKey(v.orbit, key);
    return orbit ? { ...v, orbit } : null;
  }
  const step = Math.min(KEY_TURN_DEG, v.look.fovDeg / 8);
  const turn = (dAz: number, dAlt: number): ViewState =>
    clampView({
      ...v,
      look: { ...v.look, lookAzDeg: v.look.lookAzDeg + dAz, lookAltDeg: v.look.lookAltDeg + dAlt },
    });
  switch (key) {
    case "ArrowLeft":
      return turn(-step, 0);
    case "ArrowRight":
      return turn(step, 0);
    case "ArrowUp":
      return turn(0, step);
    case "ArrowDown":
      return turn(0, -step);
    default:
      return null;
  }
}

/**
 * Preset flights (task 0039) spend this many times longer per e-fold of the
 * descent than per e-fold of the orbit zoom: the camera sinks gently to the
 * ground instead of dropping in the flight's last moment.
 */
export const DESCENT_FLIGHT_WEIGHT = 5;

/**
 * "Flight depth": the zoom depth with the descent stretched by
 * `DESCENT_FLIGHT_WEIGHT`. A flight moves evenly in it (eased), and its
 * duration follows its span.
 */
export function flightDepth(depth: number): number {
  if (depth <= ORBIT_DEPTH) return depth;
  const descent = Math.min(depth, SURFACE_DEPTH) - ORBIT_DEPTH;
  return ORBIT_DEPTH + descent * DESCENT_FLIGHT_WEIGHT + Math.max(0, depth - SURFACE_DEPTH);
}

/** The zoom depth at a flight depth (inverse of `flightDepth`). */
function depthAtFlight(f: number): number {
  if (f <= ORBIT_DEPTH) return f;
  const descentEnd = ORBIT_DEPTH + DESCENT_ZOOM_E * DESCENT_FLIGHT_WEIGHT;
  if (f <= descentEnd) return ORBIT_DEPTH + (f - ORBIT_DEPTH) / DESCENT_FLIGHT_WEIGHT;
  return SURFACE_DEPTH + (f - descentEnd);
}

/**
 * The view a fraction `u` ∈ [0, 1] of the way from `a` to `b` (preset
 * flights), eased in and out: the flight depth moves evenly (so a flight from
 * the whole system to the surface first approaches the Earth, then descends
 * slowly),
 * the orbit directions as camera.ts interpolates them, and the look – which
 * only shows during a descent – is the target's when landing, the start's
 * when taking off.
 */
export function interpolateView(a: ViewState, b: ViewState, u: number): ViewState {
  const e = smoothstep(u);
  if (e >= 1) return b;
  const fa = flightDepth(zoomDepth(a));
  const depth = depthAtFlight(fa + (flightDepth(zoomDepth(b)) - fa) * e);
  const orbitDir = interpolateCamera(a.orbit, b.orbit, u);
  const look: SurfaceLook =
    a.descent > 0 && b.descent > 0
      ? {
          lookAzDeg: a.look.lookAzDeg + wrapDeg180(b.look.lookAzDeg - a.look.lookAzDeg) * e,
          lookAltDeg: a.look.lookAltDeg + (b.look.lookAltDeg - a.look.lookAltDeg) * e,
          fovDeg: a.look.fovDeg,
        }
      : b.descent > 0
        ? b.look
        : a.look;
  return viewAtDepth({ orbit: orbitDir, descent: 0, look }, depth, look);
}

/** Whether two views look the same (to stop the loop once damping has died out). */
export function viewsClose(a: ViewState, b: ViewState): boolean {
  return (
    Math.abs(zoomDepth(a) - zoomDepth(b)) < 1e-6 &&
    Math.abs(wrapDeg180(a.orbit.azimuthDeg - b.orbit.azimuthDeg)) < 1e-4 &&
    Math.abs(a.orbit.elevationDeg - b.orbit.elevationDeg) < 1e-4 &&
    (a.descent === 0 ||
      (Math.abs(wrapDeg180(a.look.lookAzDeg - b.look.lookAzDeg)) < 1e-4 &&
        Math.abs(a.look.lookAltDeg - b.look.lookAltDeg) < 1e-4))
  );
}
