/** Typed state of the sunset page. Rendering reads it; event handlers change it. */

import { SUN_TILT_DEFAULT_DEG } from "./frameGeometry";
import type { SunsetUrlState } from "./url";

export interface SunsetState {
  /** Observer latitude φ in degrees (slider range 0…72). */
  latDeg: number;
  /** Earth's orbital position as the Sun's ecliptic longitude λ in degrees (0 = March equinox). */
  eclLonDeg: number;
  /** Camera of the celestial-sphere view: azimuth and elevation in degrees. */
  camAzDeg: number;
  camElDeg: number;
  /** Hour angle of the two animated suns on the sphere, degrees. */
  hourAngleDeg: number;
  /** Whether the sunset race runs (off by default with prefers-reduced-motion). */
  playing: boolean;
  /** Whether the daily rotation in the sky figure runs (task 0033; off with reduced motion). */
  spinning: boolean;
  /**
   * Frame of reference of the Earth view (task 0033): 0 = the Earth stands
   * still, 1 = the Sun does; in between while switching.
   */
  frame: number;
  /** Value `frame` is switching to, or null. */
  frameTarget: number | null;
  /**
   * Tilt of the Sun-frame camera about the sunlight line, degrees (task
   * 0034): positive looks from the north side; dragged vertically.
   */
  sunTiltDeg: number;
  /** Elapsed minutes of the sunset race in the horizon view. */
  raceMin: number;
  /** Zoom of the sky figure: 0 = Earth in space, 1 = the observer's sky (task 0031). */
  zoom: number;
  /** Zoom the figure is flying to, or null when it is not flying. */
  zoomTarget: number | null;
  /**
   * "Look at the sunset point" (task 0032): 0 = the user's camera, 1 = facing
   * the selected day's setting point; in between while turning.
   */
  face: number;
  /** Value `face` is turning to, or null when it is not turning. */
  faceTarget: number | null;
  /** True while the user drags the sphere (the on-screen angle is shown). */
  dragging: boolean;
}

/** Camera elevation limits for dragging the sphere, degrees. */
export const CAM_EL_MIN_DEG = 4;
export const CAM_EL_MAX_DEG = 78;

/** Camera drag: degrees of azimuth / elevation per CSS pixel. */
export const DRAG_AZ_PER_PX = 0.45;
export const DRAG_EL_PER_PX = 0.35;

/**
 * Camera after dragging the sphere by (dxPx, dyPx) CSS pixels from `start`
 * (screen y grows downwards). The sphere turns like a globe grabbed at the
 * front: the grabbed point follows the pointer.
 */
export function dragCameraDeg(
  start: { azDeg: number; elDeg: number },
  dxPx: number,
  dyPx: number,
): { azDeg: number; elDeg: number } {
  return {
    azDeg: start.azDeg + dxPx * DRAG_AZ_PER_PX,
    elDeg: Math.max(CAM_EL_MIN_DEG, Math.min(CAM_EL_MAX_DEG, start.elDeg + dyPx * DRAG_EL_PER_PX)),
  };
}

/** Keyboard turning of the sphere (task 0009): one arrow press acts like dragging this far. */
export const SKY_KEY_STEP_PX = 12;

/**
 * Drag distance in CSS pixels that an arrow key on the focused sky figure
 * stands for (screen y grows downwards), or null for any other key. Shift
 * turns in bigger steps.
 */
export function skyKeyDragPx(key: string, big: boolean): { dx: number; dy: number } | null {
  const s = big ? 4 * SKY_KEY_STEP_PX : SKY_KEY_STEP_PX;
  switch (key) {
    case "ArrowLeft":
      return { dx: -s, dy: 0 };
    case "ArrowRight":
      return { dx: s, dy: 0 };
    case "ArrowUp":
      return { dx: 0, dy: -s };
    case "ArrowDown":
      return { dx: 0, dy: s };
    default:
      return null;
  }
}

/** Initial state; latitude and orbit position from the URL when given (task 0010). */
export function createState(reducedMotion: boolean, url: SunsetUrlState = {}): SunsetState {
  return {
    latDeg: url.latDeg ?? 51,
    eclLonDeg: url.eclLonDeg ?? 90,
    camAzDeg: 208,
    camElDeg: 20,
    hourAngleDeg: 40,
    playing: !reducedMotion,
    spinning: !reducedMotion,
    frame: 0,
    frameTarget: null,
    sunTiltDeg: SUN_TILT_DEFAULT_DEG,
    raceMin: 0,
    zoom: 1,
    zoomTarget: null,
    face: 0,
    faceTarget: null,
    dragging: false,
  };
}
