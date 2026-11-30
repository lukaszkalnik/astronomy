/**
 * Public API of the astronomy core. Pages import only from here
 * (`src/lib/astro`); the modules behind it are internal. Models, sources and
 * accuracy: README.md in this folder.
 *
 * Conventions: time is Unix ms (`tMs`), angles are degrees unless the name
 * says otherwise, azimuth from North clockwise, longitude east positive.
 * 3D vectors (`Vec3`) are in the ecliptic frame of date (x → March equinox,
 * z → ecliptic north pole), lengths in AU unless the name says otherwise.
 */

export { DEG_PER_RAD, normDeg, RAD_PER_DEG, wrapDeg180 } from "./angles";
export { AU_KM, EARTH_RADIUS_KM, MOON_RADIUS_KM, SUN_RADIUS_KM } from "./bodies";
export {
  eclipticToEquatorial,
  equatorialToHorizontal,
  localSiderealTimeDeg,
  type Equatorial,
  type Horizontal,
} from "./coords";
export {
  earthOrientation,
  horizontalInFrame,
  observerFrame,
  type EarthOrientation,
  type ObserverFrame,
} from "./earthOrientation";
export {
  IDENTITY_MAT3,
  mulMat3,
  mulMat3Vec3,
  rotationXMat3,
  rotationZMat3,
  transposeMat3,
  type Mat3,
} from "./mat3";
export { moonEcliptic, type MoonEcliptic } from "./moon";
export { OBLIQUITY_J2000_DEG, obliquityDeg } from "./obliquity";
export { findLunarPhase, LUNAR_PHASE_DEG, moonPhaseName, type MoonPhaseKey } from "./phases";
export {
  moonElongationDeg,
  moonEquatorial,
  planetPosition,
  sunEquatorial,
  sunMoonPosition,
  type BodyPosition,
  type PlanetPosition,
  type SunMoonPosition,
} from "./position";
export {
  planetGeocentric,
  planetHeliocentricAu,
  PLANETS,
  type PlanetGeocentric,
  type PlanetKey,
} from "./planets";
export { BRIGHT_STARS, type BrightStar } from "./brightStars";
export { brightStarDirection, PRECESSION_DEG_PER_YEAR, starDirection } from "./stars";
export { solarDeclinationDeg, sunEcliptic, type EclipticPosition, type SunEcliptic } from "./sun";
export {
  SUN_DIAMETER_DEG,
  sunPathTangent,
  sunsetGeometry,
  sunVector,
  type SunsetGeometry,
} from "./sunsetGeometry";
export { julianDate, localDayStartMs, MS_PER_DAY, MS_PER_HOUR, MS_PER_MINUTE } from "./time";
export { add, cross, dot, length, normalize, scale, sub, type Vec3 } from "./vec3";
export {
  AU_PER_EARTH_RADIUS,
  cartesianToEcliptic,
  earthHeliocentricAu,
  eclipticToCartesian,
  moonGeocentricAu,
  sunGeocentricAu,
} from "./vectors";
