/**
 * Page state of the 3D model (orrery, task 0025). One typed object; the
 * animation loop advances it with `advance()`, controls change it, and the
 * renderer only reads it. Pure: time is always passed in.
 */

/** One sidereal day in ms: the time the Earth takes to turn once relative to the stars. */
export const SIDEREAL_DAY_MS = 86_164_090.5;

/** Default speed: one simulated hour per real second (the test sphere turns 15° per second). */
export const DEFAULT_SPEED = 3600;

/** Longest real frame step taken into account (ms); longer gaps (tab switch, debugger) are clamped. */
export const MAX_FRAME_MS = 100;

/**
 * Orbit camera around the scene's target, in the world frame (heliocentric
 * ecliptic, z towards the ecliptic north pole; see frame.ts).
 */
export interface OrbitCamera {
  /** Distance from the target, in scene units. */
  distance: number;
  /** Direction from the target to the camera: angle in the ecliptic plane from +x, counter-clockwise seen from +z. */
  azimuthDeg: number;
  /** Direction from the target to the camera: angle above the ecliptic plane. */
  elevationDeg: number;
}

export interface OrreryState {
  /** Simulated time (Unix ms). */
  tMs: number;
  /** Simulated ms per real ms. */
  speed: number;
  /** Whether simulated time runs. */
  playing: boolean;
  camera: OrbitCamera;
}

/** Start state: now, default speed; time stands still when the visitor prefers reduced motion. */
export function createState(nowMs: number, reducedMotion: boolean): OrreryState {
  return {
    tMs: nowMs,
    speed: DEFAULT_SPEED,
    playing: !reducedMotion,
    // From the vernal equinox direction: the Earth's axis (tilted towards +y)
    // leans to the right on screen.
    camera: { distance: 4, azimuthDeg: 0, elevationDeg: 15 },
  };
}

/** The state after `dtRealMs` of real time (clamped to `MAX_FRAME_MS`; nothing changes while paused). */
export function advance(st: OrreryState, dtRealMs: number): OrreryState {
  if (!st.playing || !(dtRealMs > 0)) return st;
  return { ...st, tMs: st.tMs + Math.min(dtRealMs, MAX_FRAME_MS) * st.speed };
}

/** Rotation angle of the test sphere about its axis at `tMs` (rad, [0, 2π)): one turn per sidereal day. */
export function spinAngleRad(tMs: number): number {
  const turns = tMs / SIDEREAL_DAY_MS;
  return (turns - Math.floor(turns)) * 2 * Math.PI;
}
