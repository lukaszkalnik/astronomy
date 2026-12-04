/** Typed state of the sunset page. Rendering reads it; event handlers change it. */

import { clamp01 } from "./slopeGeometry";
import type { SunsetUrlState } from "./url";

export interface SunsetState {
  /** Observer latitude φ in degrees (slider range 0…72). */
  latDeg: number;
  /** Earth's orbital position as the Sun's ecliptic longitude λ in degrees (0 = March equinox). */
  eclLonDeg: number;
  /**
   * Camera of the "one slope, two paths" figure (task 0049): 0 = side view,
   * then the fly-in, 1 = observer view with the traces complete.
   */
  view: number;
  /** True once the view came from the URL or the visitor moved it (then it goes into links). */
  viewSet: boolean;
  /** Whether the sunset race runs (off by default with prefers-reduced-motion). */
  playing: boolean;
  /** Elapsed minutes of the sunset race in the horizon view. */
  raceMin: number;
}

/** The view slider runs 0…VIEW_SLIDER_MAX (integer steps). */
export const VIEW_SLIDER_MAX = 100;

/**
 * View after dragging the figure horizontally by `dxPx` CSS pixels from
 * `start`: dragging across the whole figure width runs the whole control
 * (to the right = further in).
 */
export function viewAfterDrag(start: number, dxPx: number, widthPx: number): number {
  return clamp01(start + dxPx / Math.max(1, widthPx));
}

/** Initial state; latitude, orbit position and view from the URL when given (task 0010). */
export function createState(reducedMotion: boolean, url: SunsetUrlState = {}): SunsetState {
  return {
    latDeg: url.latDeg ?? 51,
    eclLonDeg: url.eclLonDeg ?? 90,
    view: url.view ?? 0,
    viewSet: url.view !== undefined,
    playing: !reducedMotion,
    raceMin: 0,
  };
}
