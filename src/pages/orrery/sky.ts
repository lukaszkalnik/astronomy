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
  BRIGHT_STARS,
  brightStarDirection,
  DEG_PER_RAD,
  RAD_PER_DEG,
  dot,
  horizontalInFrame,
  length,
  MOON_RADIUS_KM,
  AU_KM,
  moonGeocentricAu,
  normalize,
  planetGeocentric,
  PLANETS,
  SUN_RADIUS_KM,
  sub,
  sunGeocentricAu,
  type ObserverFrame,
  type PlanetKey,
  type Vec3,
} from "../../lib/astro";
import { angleAtDistance, radialDistance, stereoForFov } from "./projection";
import { DEFAULT_LOOK, LOOK_ALT_MAX_DEG, SURFACE_FOV_MAX_DEG, type SurfaceLook } from "./view";

export interface SkyBody {
  /** Direction from the observer, local frame (east, north, up), unit vector. */
  dir: Vec3;
  /** Altitude above the horizon (deg; no refraction) and azimuth (deg from North, clockwise). */
  altDeg: number;
  azDeg: number;
  /** Angular radius of the disc as seen from the observer, deg. */
  radiusDeg: number;
}

/** A star of the night sky (task 0036). */
export interface SkyStar {
  /** Direction, local frame (east, north, up), unit vector. */
  dir: Vec3;
  /** Visual magnitude (smaller = brighter). */
  mag: number;
  /** Orange / red star (Betelgeuse, Antares …). */
  warm: boolean;
}

/** A planet of the night sky (task 0037). */
export interface SkyPlanet {
  key: PlanetKey;
  /** Direction, local frame (east, north, up), unit vector. */
  dir: Vec3;
  /** Altitude above the horizon (deg; no refraction). */
  altDeg: number;
  /** Visual magnitude (smaller = brighter). */
  mag: number;
}

export interface Sky {
  sun: SkyBody;
  moon: SkyBody;
  /** Direction from the Moon to the Sun, local frame, unit vector: the Moon is lit from there. */
  moonToSun: Vec3;
  /** The brightest stars (astronomy core `BRIGHT_STARS`), also those below the horizon. */
  stars: SkyStar[];
  /** Mercury … Saturn (astronomy core `PLANETS`, same order), also those below the horizon. */
  planets: SkyPlanet[];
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
    stars: BRIGHT_STARS.map((star) => ({
      dir: toLocal(frame, brightStarDirection(star, tMs)),
      mag: star[2],
      warm: star[3] === 1,
    })),
    planets: PLANETS.map((key) => {
      const { au, mag } = planetGeocentric(key, tMs);
      const { dir, altDeg } = body(frame, sub(au, frame.positionAu), 0);
      return { key, dir, altDeg, mag };
    }),
  };
}

/**
 * Sun altitudes (deg) between which the stars come out: none while the Sun
 * is higher than `STARS_FROM_DEG` (the brightest appear in civil twilight),
 * all at full brightness once it is below `STARS_FULL_DEG` (task 0036).
 */
export const STARS_FROM_DEG = -3;
export const STARS_FULL_DEG = -12;

/** How visible the stars are for the Sun at `sunAltDeg`: 0 (day) … 1 (dark night). */
export function starVisibility(sunAltDeg: number): number {
  if (!(sunAltDeg < STARS_FROM_DEG)) return 0;
  return Math.min(1, (STARS_FROM_DEG - sunAltDeg) / (STARS_FROM_DEG - STARS_FULL_DEG));
}

/**
 * Brightness of a star of magnitude `mag` when the stars are `visibility`
 * visible (0 … 1): brighter stars come out first and shine more; a star of
 * magnitude 3.4 reaches 0.4, Sirius 1.
 */
export function starBrightness(mag: number, visibility: number): number {
  const v = Math.max(0, Math.min(1, visibility));
  // 0 … 1 from the faintest (3.4) to the brightest (−1.5) star in the catalogue.
  const b = Math.max(0, Math.min(1, (3.4 - mag) / 4.9));
  // Faint stars wait for a darker sky: the threshold falls from 0.6 to 0 as the star gets brighter.
  const shown = Math.max(0, Math.min(1, (v - 0.6 * (1 - b)) / (1 - 0.6 * (1 - b))));
  return shown * (0.4 + 0.6 * b);
}

/**
 * A planet is labelled in the figure once it shines at least this bright
 * (`starBrightness`, 0 … 1): in late twilight, not as the first faint dot.
 */
export const PLANET_LABEL_FROM = 0.3;

/** Whether `planet` is above the horizon and bright enough in the sky of `visibility` to carry a label. */
export function planetLabelled(
  planet: Pick<SkyPlanet, "altDeg" | "mag">,
  visibility: number,
): boolean {
  return planet.altDeg > 0 && starBrightness(planet.mag, visibility) >= PLANET_LABEL_FROM;
}

/**
 * Share of the figure's height below the horizon on landing, in the middle
 * of the figure (task 0046): the ground shows nothing, so the sky fills the rest.
 */
export const LANDING_GROUND_SHARE = 0.18;

/**
 * Look altitude on landing (deg) for a figure of `aspect` (width / height),
 * in the widest view: the horizon in the middle of the figure lies
 * `LANDING_GROUND_SHARE` of the height above the bottom edge (about 51° up on
 * a wide laptop figure). On a tall figure (upright phone) it stops where the
 * top edge would pass the zenith down to the far horizon – there would be
 * ground upside down at the top – so the ground there takes a little more.
 * Never below `DEFAULT_LOOK`'s altitude.
 */
export function landingAltDeg(aspect: number): number {
  if (!(aspect > 0) || !Number.isFinite(aspect)) return DEFAULT_LOOK.lookAltDeg;
  const p = stereoForFov(SURFACE_FOV_MAX_DEG);
  const halfHeight = radialDistance((SURFACE_FOV_MAX_DEG / 2) * RAD_PER_DEG, p) / aspect;
  const wantedDeg = angleAtDistance((1 - 2 * LANDING_GROUND_SHARE) * halfHeight, p) * DEG_PER_RAD;
  const topDeg = angleAtDistance(halfHeight, p) * DEG_PER_RAD;
  return Math.max(DEFAULT_LOOK.lookAltDeg, Math.min(wantedDeg, 180 - topDeg, LOOK_ALT_MAX_DEG));
}

/**
 * Look on landing (descent, "Stand on the Earth") for a figure of `aspect`:
 * towards the Sun if it is up, else the Moon if it is up, else the equator
 * (south on the northern hemisphere, north on the southern). The view is
 * aimed `landingAltDeg(aspect)` up, so the sky fills most of the figure and
 * the horizon with its compass points stays in view; on a very wide figure a
 * body higher than that + 30° raises it to 30° below the body (at most 60°).
 */
export function landingLook(sky: Sky, latDeg: number, aspect: number): SurfaceLook {
  const lookAltDeg = landingAltDeg(aspect);
  const up = [sky.sun, sky.moon].find((b) => b.altDeg > 0);
  if (!up) return { ...DEFAULT_LOOK, lookAzDeg: latDeg < 0 ? 0 : 180, lookAltDeg };
  return {
    ...DEFAULT_LOOK,
    lookAzDeg: up.azDeg,
    lookAltDeg: Math.max(lookAltDeg, Math.min(60, up.altDeg - 30)),
  };
}

/** "Enlarge" switch of the surface view: the Sun's and the Moon's discs drawn at least this many times their true size. */
export const SKY_ENLARGE_FACTOR = 5;
/**
 * Sun and Moon on the ground (task 0040): in a wide view their true size
 * (about half a degree) is a few pixels, too small to see the Moon's phase.
 * They are drawn at least `MIN_SKY_DISC_PX` across (CSS px, at the view's
 * centre), at most `MAX_SKY_AUTO_ENLARGE` times their true size; zooming
 * in, they shrink smoothly to the true size (like the space view's scale
 * blend; the badge says so). The Moon's mean angular radius is the
 * reference, and both bodies get the same factor, so their sizes compare truly.
 */
export const MIN_SKY_DISC_PX = 28;
/** Smallest factor drawn (and named by the badge) above the true size. */
export const SKY_SCALE_SHOWN_FROM = 1.05;
export const MAX_SKY_AUTO_ENLARGE = 30;
/** Mean angular radius of the Moon seen from the Earth, deg (1737.4 km at 384 400 km). */
export const MOON_MEAN_RADIUS_DEG = 0.259;

/**
 * Size factor of the Sun and the Moon on the ground for a view showing
 * `pxPerDeg` at its centre; with the "enlarge" switch on, at least
 * `SKY_ENLARGE_FACTOR`. 1 = true size.
 */
export function skyBodyScale(pxPerDeg: number, enlarge: boolean): number {
  const truePx = 2 * MOON_MEAN_RADIUS_DEG * pxPerDeg;
  const raw = truePx > 0 ? Math.min(MAX_SKY_AUTO_ENLARGE, MIN_SKY_DISC_PX / truePx) : 1;
  // Within 5 % of the true size it is the true size (a step of < 1.5 px), so the badge never says "×1".
  const auto = raw < SKY_SCALE_SHOWN_FROM ? 1 : raw;
  return enlarge ? Math.max(auto, SKY_ENLARGE_FACTOR) : auto;
}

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
