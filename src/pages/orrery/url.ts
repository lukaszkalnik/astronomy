/**
 * URL parameters of the 3D model page (tasks 0010, 0027, 0028):
 * `?d=2026-12-15T20:00Z` – the shown moment (a page opened without `d` shows
 * "now"); `&dist=0.3&az=-30&el=20` – the camera (distance from its target
 * in AU, azimuth and elevation in degrees; see camera.ts). The camera counts
 * only with all three values valid; otherwise the page opens with its
 * default view.
 */
import {
  buildSearch,
  formatDateTimeParam,
  formatDecimalParam,
  parseDateTimeParam,
  parseDecimalParam,
} from "../../lib/urlState";
import { clampCamera, MAX_DISTANCE_AU, MAX_ELEVATION_DEG, MIN_DISTANCE_AU } from "./camera";
import type { OrbitCamera } from "./state";

export interface OrreryUrlState {
  tMs?: number;
  camera?: OrbitCamera;
}

/** Decimals written for the camera distance (AU): 0.000130 AU, the closest distance, keeps 3 digits. */
const DISTANCE_DECIMALS = 6;
const ANGLE_DECIMALS = 1;

/** `d`, `dist`, `az`, `el` (validated: format, range); anything malformed is left out. */
export function parseOrreryUrl(search: string): OrreryUrlState {
  const params = new URLSearchParams(search);
  const out: OrreryUrlState = {};
  const tMs = parseDateTimeParam(params.get("d"));
  if (tMs !== null) out.tMs = tMs;
  const distance = parseDecimalParam(params.get("dist"), MIN_DISTANCE_AU, MAX_DISTANCE_AU);
  const azimuthDeg = parseDecimalParam(params.get("az"), -180, 180);
  const elevationDeg = parseDecimalParam(params.get("el"), -MAX_ELEVATION_DEG, MAX_ELEVATION_DEG);
  if (distance !== null && azimuthDeg !== null && elevationDeg !== null) {
    out.camera = clampCamera({ distance, azimuthDeg, elevationDeg });
  }
  return out;
}

/**
 * The query string for the moment `tMs` (to the minute, UTC) and the
 * `camera`; either may be null (not part of the link). "" for neither.
 */
export function orrerySearch(tMs: number | null, camera: OrbitCamera | null = null): string {
  const params: [string, string][] = [];
  if (tMs !== null) params.push(["d", formatDateTimeParam(tMs)]);
  if (camera !== null) {
    const c = clampCamera(camera);
    params.push(
      ["dist", formatDecimalParam(c.distance, DISTANCE_DECIMALS)],
      ["az", formatDecimalParam(c.azimuthDeg, ANGLE_DECIMALS)],
      ["el", formatDecimalParam(c.elevationDeg, ANGLE_DECIMALS)],
    );
  }
  return buildSearch(params);
}
