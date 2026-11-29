/**
 * Orientation of the Earth and an observer's local frame in the ecliptic frame
 * of date (see `vectors.ts`). Spherical Earth of radius `EARTH_RADIUS_KM`, the
 * same model as the Moon's parallax in `sunMoonPosition`. Pure functions.
 */

import { normDeg, RAD_PER_DEG as R } from "./angles";
import { localSiderealTimeDeg, type Horizontal } from "./coords";
import { mulMat3, mulMat3Vec3, rotationXMat3, rotationZMat3, type Mat3 } from "./mat3";
import { obliquityDeg } from "./obliquity";
import { AU_PER_EARTH_RADIUS } from "./vectors";
import { dot, normalize, scale, type Vec3 } from "./vec3";

export interface EarthOrientation {
  /**
   * Rotation from the Earth-fixed frame (x → latitude 0°, longitude 0°;
   * y → longitude 90° E; z → North Pole) into the ecliptic frame of date.
   */
  earthToEcliptic: Mat3;
  /** Unit vector of the Earth's rotation axis towards the North Pole, ecliptic frame. */
  axis: Vec3;
  /** Rotation angle of the prime meridian from the March equinox (= GMST), degrees [0, 360). */
  rotationDeg: number;
  /** Tilt of the axis against the ecliptic pole (obliquity ε), degrees. */
  obliquityDeg: number;
}

/**
 * Tilt and rotation of the Earth at `tMs`: Earth-fixed → equatorial of date by
 * the rotation angle (GMST, Meeus eq. 12.4) about the axis, then equatorial →
 * ecliptic by −ε about the equinox direction (the inverse of
 * `eclipticToEquatorial`). Precession is in ε and the equinox of date; nutation
 * and polar motion are below the model accuracy.
 */
export function earthOrientation(tMs: number): EarthOrientation {
  const eps = obliquityDeg(tMs);
  const rotationDeg = localSiderealTimeDeg(tMs, 0);
  const earthToEcliptic = mulMat3(rotationXMat3(-eps), rotationZMat3(rotationDeg));
  return {
    earthToEcliptic,
    axis: [0, Math.sin(eps * R), Math.cos(eps * R)],
    rotationDeg,
    obliquityDeg: eps,
  };
}

export interface ObserverFrame {
  /** Observer's position relative to the Earth's centre, AU (ecliptic frame). */
  positionAu: Vec3;
  /** Unit vector towards the local east (horizontal), ecliptic frame. */
  east: Vec3;
  /** Unit vector towards the local north (horizontal, along the meridian), ecliptic frame. */
  north: Vec3;
  /** Unit vector to the zenith (straight up), ecliptic frame. */
  up: Vec3;
}

/**
 * Where an observer at (`latDeg` north positive, `lonDeg` east positive)
 * stands at `tMs` and which way east, north and up point, all in the ecliptic
 * frame of date. A direction `d` (unit vector) has altitude asin(d·up) and
 * azimuth atan2(d·east, d·north) (from North, clockwise), see
 * `horizontalInFrame`. At a pole, east and north are the limits of the
 * formulas along the meridian `lonDeg` (at the North Pole "north" points along
 * the meridian lonDeg + 180°).
 */
export function observerFrame(tMs: number, latDeg: number, lonDeg: number): ObserverFrame {
  const m = earthOrientation(tMs).earthToEcliptic;
  const p = latDeg * R;
  const l = lonDeg * R;
  const up: Vec3 = [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
  const east: Vec3 = [-Math.sin(l), Math.cos(l), 0];
  const north: Vec3 = [-Math.sin(p) * Math.cos(l), -Math.sin(p) * Math.sin(l), Math.cos(p)];
  const upEcl = mulMat3Vec3(m, up);
  return {
    positionAu: scale(upEcl, AU_PER_EARTH_RADIUS),
    east: mulMat3Vec3(m, east),
    north: mulMat3Vec3(m, north),
    up: upEcl,
  };
}

/**
 * Altitude and azimuth of the direction `d` (any length, ecliptic frame) in an
 * observer's local frame. Use `target − frame.positionAu` (geocentric target)
 * for the topocentric direction.
 */
export function horizontalInFrame(frame: ObserverFrame, d: Vec3): Horizontal {
  const u = normalize(d);
  const altDeg = Math.asin(Math.max(-1, Math.min(1, dot(u, frame.up)))) / R;
  const azDeg = normDeg(Math.atan2(dot(u, frame.east), dot(u, frame.north)) / R);
  return { altDeg, azDeg };
}
