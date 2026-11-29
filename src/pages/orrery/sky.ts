/**
 * The sky of the observer in the surface view (task 0029): where the Sun
 * and the Moon stand, how big they look, which way the Moon's lit side
 * faces, and how bright the sky is. Directions come from the 3D vectors of
 * the astronomy core seen from the observer's frame (task 0026), so they
 * match `sunMoonPosition()` – the moon path page's sky (unit-tested within
 * 0.1°). No atmospheric refraction yet, like the moon path page (task 0011
 * adds it to both). Pure, unit-tested.
 *
 * Local frame of the surface scene: east, north, up (x, y, z), unit vectors.
 */
import {
  DEG_PER_RAD,
  dot,
  horizontalInFrame,
  length,
  MOON_RADIUS_KM,
  AU_KM,
  moonGeocentricAu,
  normalize,
  SUN_RADIUS_KM,
  sub,
  sunGeocentricAu,
  type ObserverFrame,
  type Vec3,
} from "../../lib/astro";
import { DEFAULT_LOOK, type SurfaceLook } from "./view";

export interface SkyBody {
  /** Direction from the observer, local frame (east, north, up), unit vector. */
  dir: Vec3;
  /** Altitude above the horizon (deg; no refraction) and azimuth (deg from North, clockwise). */
  altDeg: number;
  azDeg: number;
  /** Angular radius of the disc as seen from the observer, deg. */
  radiusDeg: number;
}

export interface Sky {
  sun: SkyBody;
  moon: SkyBody;
  /** Direction from the Moon to the Sun, local frame, unit vector: the Moon is lit from there. */
  moonToSun: Vec3;
}

/** A world-frame direction in the local frame (east, north, up) of `frame`. */
export function toLocal(frame: ObserverFrame, d: Vec3): Vec3 {
  return [dot(d, frame.east), dot(d, frame.north), dot(d, frame.up)];
}

function body(frame: ObserverFrame, fromObserverAu: Vec3, radiusAu: number): SkyBody {
  const { altDeg, azDeg } = horizontalInFrame(frame, fromObserverAu);
  return {
    dir: normalize(toLocal(frame, fromObserverAu)),
    altDeg,
    azDeg,
    radiusDeg: Math.asin(radiusAu / length(fromObserverAu)) * DEG_PER_RAD,
  };
}

/**
 * Sun and Moon at `tMs` for the observer `frame` (observerFrame at the same
 * time): topocentric directions (the observer stands `frame.positionAu`
 * away from the Earth's centre), true angular sizes, and the sunlight's
 * direction at the Moon, which gives the phase and the tilt of the lit side
 * (mirrored on the southern hemisphere by itself).
 */
export function skyAt(tMs: number, frame: ObserverFrame): Sky {
  const sunGeo = sunGeocentricAu(tMs);
  const moonGeo = moonGeocentricAu(tMs);
  return {
    sun: body(frame, sub(sunGeo, frame.positionAu), SUN_RADIUS_KM / AU_KM),
    moon: body(frame, sub(moonGeo, frame.positionAu), MOON_RADIUS_KM / AU_KM),
    moonToSun: normalize(toLocal(frame, sub(sunGeo, moonGeo))),
  };
}

/**
 * Look on landing (descent, "Stand on the Earth"): towards the Sun if it is
 * up, else the Moon if it is up, else the equator (south on the northern
 * hemisphere, north on the southern). The view is aimed 15° up, so the
 * horizon with its compass points is in view; a body higher than 45° (out of
 * the widest view) raises it to 30° below the body.
 */
export function landingLook(sky: Sky, latDeg: number): SurfaceLook {
  const up = [sky.sun, sky.moon].find((b) => b.altDeg > 0);
  if (!up) return { ...DEFAULT_LOOK, lookAzDeg: latDeg < 0 ? 0 : 180 };
  return {
    ...DEFAULT_LOOK,
    lookAzDeg: up.azDeg,
    lookAltDeg: Math.min(60, Math.max(DEFAULT_LOOK.lookAltDeg, up.altDeg - 30)),
  };
}

/** "Enlarge" switch of the surface view: the Sun's and the Moon's discs drawn this many times their true size. */
export const SKY_ENLARGE_FACTOR = 5;

/** Mix of the three sky colour sets; the weights add up to 1. */
export interface SkyLight {
  day: number;
  twilight: number;
  night: number;
}

/**
 * Sun altitudes (deg) of the sky colours: full daylight from `DAY_FROM_DEG`,
 * twilight colours at `TWILIGHT_DEG` (sunrise / sunset glow, just after the
 * Sun has set), dark from `NIGHT_FROM_DEG` (−12°, nautical twilight's end:
 * the sky is close to its darkest). Linear in between.
 */
export const DAY_FROM_DEG = 6;
export const TWILIGHT_DEG = -3;
export const NIGHT_FROM_DEG = -12;

/** The sky's colour mix for the Sun at `sunAltDeg` (a simple gradient: day, twilight, night). */
export function skyLight(sunAltDeg: number): SkyLight {
  if (!(sunAltDeg < DAY_FROM_DEG)) return { day: 1, twilight: 0, night: 0 };
  if (sunAltDeg >= TWILIGHT_DEG) {
    const day = (sunAltDeg - TWILIGHT_DEG) / (DAY_FROM_DEG - TWILIGHT_DEG);
    return { day, twilight: 1 - day, night: 0 };
  }
  if (sunAltDeg > NIGHT_FROM_DEG) {
    const twilight = (sunAltDeg - NIGHT_FROM_DEG) / (TWILIGHT_DEG - NIGHT_FROM_DEG);
    return { day: 0, twilight, night: 1 - twilight };
  }
  return { day: 0, twilight: 0, night: 1 };
}

/** Which word describes the sky (readout, figure label): the largest weight wins. */
export function skyKind(light: SkyLight): keyof SkyLight {
  if (light.day >= light.twilight && light.day >= light.night) return "day";
  return light.twilight >= light.night ? "twilight" : "night";
}
