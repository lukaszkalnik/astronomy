/**
 * Public API of the astronomy core. Pages import only from here
 * (`src/lib/astro`); the modules behind it are internal. Models, sources and
 * accuracy: README.md in this folder.
 *
 * Conventions: time is Unix ms (`tMs`), angles are degrees unless the name
 * says otherwise, azimuth from North clockwise, longitude east positive.
 */

export { DEG_PER_RAD, normDeg, RAD_PER_DEG, wrapDeg180 } from "./angles";
export {
  eclipticToEquatorial,
  equatorialToHorizontal,
  localSiderealTimeDeg,
  type Equatorial,
  type Horizontal,
} from "./coords";
export { moonEcliptic, type MoonEcliptic } from "./moon";
export { OBLIQUITY_J2000_DEG, obliquityDeg } from "./obliquity";
export { findLunarPhase, LUNAR_PHASE_DEG, moonPhaseName, type MoonPhaseKey } from "./phases";
export {
  moonElongationDeg,
  moonEquatorial,
  sunEquatorial,
  sunMoonPosition,
  type BodyPosition,
  type SunMoonPosition,
} from "./position";
export { solarDeclinationDeg, sunEcliptic, type EclipticPosition, type SunEcliptic } from "./sun";
export {
  SUN_DIAMETER_DEG,
  sunPathTangent,
  sunsetGeometry,
  sunVector,
  type SunsetGeometry,
} from "./sunsetGeometry";
export { julianDate, localDayStartMs, MS_PER_DAY, MS_PER_HOUR, MS_PER_MINUTE } from "./time";
export { cross, dot, normalize, scale, type Vec3 } from "./vec3";
