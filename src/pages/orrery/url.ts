/**
 * URL parameters of the 3D model page (tasks 0010, 0027–0029):
 * - `?d=2026-12-15T20:00Z` – the shown moment (a page opened without `d`
 *   shows "now");
 * - `&dist=0.3&az=-30&el=20` – the orbit camera (distance from its target in
 *   AU, azimuth and elevation in degrees; camera.ts), all three or none;
 * - `&desc=1&laz=135&lalt=20&fov=70` – on the way down or on the surface
 *   (view.ts): descent 0…1, the look's azimuth (from North, clockwise) and
 *   altitude, the field of view; all four or none, and only with the orbit
 *   camera;
 * - `&place=cologne` or `&lat=…&lon=…` – the observer's place
 *   (../shared/location.ts);
 * - `&big=1` – Sun and Moon enlarged in the surface view.
 * Anything malformed is left out; the page then uses its defaults.
 */
import {
  buildSearch,
  formatDateTimeParam,
  formatDecimalParam,
  parseDateTimeParam,
  parseDecimalParam,
} from "../../lib/urlState";
import { locationParams, parseLocationParams, type Location } from "../shared/location";
import { clampCamera, MAX_DISTANCE_AU, MAX_ELEVATION_DEG, MIN_DISTANCE_AU } from "./camera";
import type { OrbitCamera } from "./state";
import {
  clampView,
  DEFAULT_LOOK,
  LOOK_ALT_MAX_DEG,
  LOOK_ALT_MIN_DEG,
  SURFACE_FOV_MAX_DEG,
  SURFACE_FOV_MIN_DEG,
  type SurfaceLook,
  type ViewState,
} from "./view";

export interface OrreryUrlState {
  tMs?: number;
  camera?: OrbitCamera;
  /** Descent and look (only together with `camera`). */
  descent?: { descent: number; look: SurfaceLook };
  /** Place from the link; may hold only one coordinate (the page fills the other). */
  location?: Partial<Location>;
  enlargeSky?: true;
}

/** Decimals written for the camera distance (AU): 0.000130 AU, the closest distance, keeps 3 digits. */
const DISTANCE_DECIMALS = 6;
const ANGLE_DECIMALS = 1;
const DESCENT_DECIMALS = 3;

/** `d`, the camera, the descent, the place and `big` (validated: format, range). */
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
    const descent = parseDecimalParam(params.get("desc"), 0, 1);
    const lookAzDeg = parseDecimalParam(params.get("laz"), 0, 360);
    const lookAltDeg = parseDecimalParam(params.get("lalt"), LOOK_ALT_MIN_DEG, LOOK_ALT_MAX_DEG);
    const fovDeg = parseDecimalParam(params.get("fov"), SURFACE_FOV_MIN_DEG, SURFACE_FOV_MAX_DEG);
    if (
      descent !== null &&
      descent > 0 &&
      lookAzDeg !== null &&
      lookAltDeg !== null &&
      fovDeg !== null
    ) {
      out.descent = { descent, look: { lookAzDeg, lookAltDeg, fovDeg } };
    }
  }
  const location = parseLocationParams(params);
  if (location.latDeg !== undefined || location.lonDeg !== undefined) out.location = location;
  if (params.get("big") === "1") out.enlargeSky = true;
  return out;
}

/** The view a link describes (orbit camera plus descent), or undefined without a camera. */
export function viewFromUrl(u: OrreryUrlState): ViewState | undefined {
  if (!u.camera) return undefined;
  return clampView({
    orbit: u.camera,
    descent: u.descent?.descent ?? 0,
    look: u.descent?.look ?? DEFAULT_LOOK,
  });
}

/** What a link carries; null leaves a part out. */
export interface OrreryLink {
  tMs: number | null;
  view: ViewState | null;
  location: Location | null;
  enlargeSky: boolean;
}

/** The query string for a link ("" when it carries nothing). */
export function orrerySearch(link: OrreryLink): string {
  const params: [string, string][] = [];
  if (link.tMs !== null) params.push(["d", formatDateTimeParam(link.tMs)]);
  if (link.view !== null) {
    const v = clampView(link.view);
    const c = v.orbit;
    params.push(
      ["dist", formatDecimalParam(c.distance, DISTANCE_DECIMALS)],
      ["az", formatDecimalParam(c.azimuthDeg, ANGLE_DECIMALS)],
      ["el", formatDecimalParam(c.elevationDeg, ANGLE_DECIMALS)],
    );
    // Rounded down to 0, a small descent would drop out of the link: keep at least 0.001.
    const descent = v.descent > 0 ? Math.max(v.descent, 10 ** -DESCENT_DECIMALS) : 0;
    if (descent > 0) {
      params.push(
        ["desc", formatDecimalParam(descent, DESCENT_DECIMALS)],
        ["laz", formatDecimalParam(v.look.lookAzDeg, ANGLE_DECIMALS)],
        ["lalt", formatDecimalParam(v.look.lookAltDeg, ANGLE_DECIMALS)],
        ["fov", formatDecimalParam(v.look.fovDeg, ANGLE_DECIMALS)],
      );
    }
  }
  if (link.location !== null) params.push(...locationParams(link.location));
  if (link.enlargeSky) params.push(["big", "1"]);
  return buildSearch(params);
}
