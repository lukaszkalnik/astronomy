/** Angle helpers. Pure functions, no DOM or global state. */

/** Radians per degree. */
export const RAD_PER_DEG = Math.PI / 180;

/** Degrees per radian. */
export const DEG_PER_RAD = 180 / Math.PI;

/** Normalise an angle in degrees to the range [0, 360). */
export function normDeg(deg: number): number {
  const r = deg % 360;
  // A tiny negative r rounds to exactly 360 when shifted; `+ 0` turns -0 into 0.
  const n = r < 0 ? r + 360 : r;
  return n === 360 ? 0 : n + 0;
}

/**
 * Normalise an angle in degrees to the signed range [−180, 180), e.g. the
 * shortest turn from one azimuth to another: `wrapDeg180(toDeg − fromDeg)`.
 */
export function wrapDeg180(deg: number): number {
  return normDeg(deg + 180) - 180;
}
