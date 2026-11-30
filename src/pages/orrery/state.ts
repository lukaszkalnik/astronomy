/**
 * Page state of the 3D model (orrery, tasks 0025, 0027–0029). One typed object;
 * the animation loop advances it with `advance()`, controls change it, and
 * the renderer only reads it. Pure: time is always passed in.
 */
import { MS_PER_DAY, MS_PER_HOUR } from "../../lib/astro";
import { URL_MAX_YEAR, URL_MIN_YEAR } from "../../lib/urlState";
import { SYSTEM_VIEW } from "./camera";
import { DEFAULT_LOCATION, type Location } from "../shared/location";
import { clampView, orbitView, type ViewState } from "./view";

/** Longest real frame step taken into account (ms); longer gaps (tab switch, debugger) are clamped. */
export const MAX_FRAME_MS = 100;

/**
 * Speed presets: simulated ms per real ms, keyed by their catalog name
 * (`speed…`). "month" is 30 days, a round value close to the 29.5-day cycle
 * of the Moon's phases.
 */
export const SPEEDS = {
  realTime: 1,
  hour: MS_PER_HOUR / 1000,
  day: MS_PER_DAY / 1000,
  week: (7 * MS_PER_DAY) / 1000,
  month: (30 * MS_PER_DAY) / 1000,
} as const;

export type SpeedKey = keyof typeof SPEEDS;
export const SPEED_KEYS = Object.keys(SPEEDS) as SpeedKey[];

/** Start speed: one day per second – the Moon goes round once in about half a minute. */
export const DEFAULT_SPEED: SpeedKey = "day";

/**
 * Fastest speed on the way down and on the ground (task 0039): faster, the
 * sky only flickers between day and night, and the readout cannot follow.
 */
export const SURFACE_MAX_SPEED: SpeedKey = "hour";

/** Time range of the model (the same years a link may carry, task 0010). */
export const MIN_T_MS = Date.UTC(URL_MIN_YEAR, 0, 1);
export const MAX_T_MS = Date.UTC(URL_MAX_YEAR, 11, 31, 23, 59);

/**
 * Orbit camera around the scene's target, in the world frame (heliocentric
 * ecliptic, z towards the ecliptic north pole; see frame.ts).
 */
export interface OrbitCamera {
  /** Distance from the target, AU. */
  distance: number;
  /** Direction from the target to the camera: angle in the ecliptic plane from +x, counter-clockwise seen from +z. */
  azimuthDeg: number;
  /** Direction from the target to the camera: angle above the ecliptic plane. */
  elevationDeg: number;
}

export interface OrreryState {
  /** Simulated time (Unix ms), within [MIN_T_MS, MAX_T_MS]. */
  tMs: number;
  speed: SpeedKey;
  /** Whether simulated time runs. */
  playing: boolean;
  /** Camera: orbit, descent and the observer's look (view.ts). */
  view: ViewState;
  /** The observer's place (surface view, readout). */
  location: Location;
  /** Surface view: Sun and Moon drawn enlarged (the badge says so). */
  enlargeSky: boolean;
}

/** `tMs` limited to the model's time range (NaN → the start of the range). */
export function clampTime(tMs: number): number {
  if (!(tMs >= MIN_T_MS)) return MIN_T_MS;
  return Math.min(tMs, MAX_T_MS);
}

/** Optional parts of the start state (from the link, storage or the figure's shape). */
export interface StartOptions {
  view?: ViewState;
  location?: Location;
  enlargeSky?: boolean;
}

/**
 * Start state at `tMs`, default speed, seen as `opts.view` says (default: the
 * "whole system" view, camera.ts), at `opts.location` (default Cologne);
 * time stands still when the visitor prefers reduced motion.
 */
export function createState(
  tMs: number,
  reducedMotion: boolean,
  opts: StartOptions = {},
): OrreryState {
  return {
    tMs: clampTime(tMs),
    speed: DEFAULT_SPEED,
    playing: !reducedMotion,
    view: clampView(opts.view ?? orbitView(SYSTEM_VIEW)),
    location: opts.location ?? { ...DEFAULT_LOCATION },
    enlargeSky: opts.enlargeSky ?? false,
  };
}

/**
 * The state after `dtRealMs` of real time (clamped to `MAX_FRAME_MS`; nothing
 * changes while paused). At the end of the time range time stops.
 */
export function advance(st: OrreryState, dtRealMs: number): OrreryState {
  if (!st.playing || !(dtRealMs > 0)) return st;
  const tMs = clampTime(st.tMs + Math.min(dtRealMs, MAX_FRAME_MS) * SPEEDS[st.speed]);
  return tMs >= MAX_T_MS ? { ...st, tMs, playing: false } : { ...st, tMs };
}

/** A speed key from a form value, or null (allow-list). */
export function parseSpeed(raw: unknown): SpeedKey | null {
  return typeof raw === "string" && (SPEED_KEYS as string[]).includes(raw)
    ? (raw as SpeedKey)
    : null;
}

/** The speed a landing slowed down, to restore on the way back up (null: none). */
export type SpeedBeforeLanding = SpeedKey | null;

/**
 * The state once the view went from a descent of `descentBefore` to
 * `st.view.descent` (task 0039): starting down to the ground (0 → > 0) slows
 * time to at most `SURFACE_MAX_SPEED` and remembers the speed it had; back in
 * orbit (> 0 → 0) that speed returns – unless the visitor chose another one
 * meanwhile. Returns the state and what is remembered now.
 */
export function speedForView(
  st: OrreryState,
  descentBefore: number,
  remembered: SpeedBeforeLanding,
): { st: OrreryState; remembered: SpeedBeforeLanding } {
  const down = st.view.descent > 0;
  const wasDown = descentBefore > 0;
  if (down && !wasDown && SPEEDS[st.speed] > SPEEDS[SURFACE_MAX_SPEED]) {
    return { st: { ...st, speed: SURFACE_MAX_SPEED }, remembered: st.speed };
  }
  // The visitor picked another speed since landing: theirs stays.
  const still = remembered !== null && st.speed === SURFACE_MAX_SPEED ? remembered : null;
  if (!down && wasDown && still !== null) {
    return { st: { ...st, speed: still }, remembered: null };
  }
  return { st, remembered: still };
}
