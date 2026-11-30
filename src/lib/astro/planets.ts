/**
 * The five planets seen with the naked eye – Mercury, Venus, Mars, Jupiter
 * and Saturn – as 3D vectors in the ecliptic frame of date (vectors.ts),
 * plus their brightness (task 0037). Pure functions.
 *
 * Source: Paul Schlyter, "How to compute planetary positions"
 * (https://stjarnhimlen.se/comp/ppcomp.html), the same as the Sun and the
 * Moon: mean orbital elements of date, Kepler's equation, the main mutual
 * perturbations of Jupiter and Saturn, and the magnitude formulas
 * (phase angle; Saturn's rings). Positions are geometric (no light time,
 * no aberration: ≤ 0.01°); accuracy ≈ 0.05° against JPL Horizons
 * (`referencePlanets.test.ts`).
 */

import { normDeg, RAD_PER_DEG as R } from "./angles";
import { schlyterDay } from "./time";
import { add, type Vec3 } from "./vec3";
import { cartesianToEcliptic, sunGeocentricAu } from "./vectors";

/** Key of a naked-eye planet; the display name comes from the page's catalog. */
export type PlanetKey = "mercury" | "venus" | "mars" | "jupiter" | "saturn";

/** The planets in order from the Sun. */
export const PLANETS: readonly PlanetKey[] = ["mercury", "venus", "mars", "jupiter", "saturn"];

/** Schlyter's orbital elements: value at day 0 and change per day (angles in degrees, `a` in AU). */
interface Elements {
  /** Longitude of the ascending node N. */
  node: readonly [number, number];
  /** Inclination i. */
  incl: readonly [number, number];
  /** Argument of perihelion w. */
  argPeri: readonly [number, number];
  /** Semi-major axis a, AU. */
  a: number;
  /** Eccentricity e. */
  ecc: readonly [number, number];
  /** Mean anomaly M. */
  meanAnomaly: readonly [number, number];
  /** Magnitude: base value and coefficients of the phase angle FV (deg): c1·FV + c3·FV³ + c6·FV⁶. */
  mag: readonly [base: number, c1: number, c3: number, c6: number];
}

const ELEMENTS: Record<PlanetKey, Elements> = {
  mercury: {
    node: [48.3313, 3.24587e-5],
    incl: [7.0047, 5.0e-8],
    argPeri: [29.1241, 1.01444e-5],
    a: 0.387098,
    ecc: [0.205635, 5.59e-10],
    meanAnomaly: [168.6562, 4.0923344368],
    mag: [-0.36, 0.027, 0, 2.2e-13],
  },
  venus: {
    node: [76.6799, 2.4659e-5],
    incl: [3.3946, 2.75e-8],
    argPeri: [54.891, 1.38374e-5],
    a: 0.72333,
    ecc: [0.006773, -1.302e-9],
    meanAnomaly: [48.0052, 1.6021302244],
    mag: [-4.34, 0.013, 4.2e-7, 0],
  },
  mars: {
    node: [49.5574, 2.11081e-5],
    incl: [1.8497, -1.78e-8],
    argPeri: [286.5016, 2.92961e-5],
    a: 1.523688,
    ecc: [0.093405, 2.516e-9],
    meanAnomaly: [18.6021, 0.5240207766],
    mag: [-1.51, 0.016, 0, 0],
  },
  jupiter: {
    node: [100.4542, 2.76854e-5],
    incl: [1.303, -1.557e-7],
    argPeri: [273.8777, 1.64505e-5],
    a: 5.20256,
    ecc: [0.048498, 4.469e-9],
    meanAnomaly: [19.895, 0.0830853001],
    mag: [-9.25, 0.014, 0, 0],
  },
  saturn: {
    node: [113.6634, 2.3898e-5],
    incl: [2.4886, -1.081e-7],
    argPeri: [339.3939, 2.97661e-5],
    a: 9.55475,
    ecc: [0.055546, -9.499e-9],
    meanAnomaly: [316.967, 0.0334442282],
    mag: [-9.0, 0.044, 0, 0],
  },
};

const at = ([v0, perDay]: readonly [number, number], d: number): number => v0 + perDay * d;
const sinD = (deg: number): number => Math.sin(deg * R);
const cosD = (deg: number): number => Math.cos(deg * R);

/** Mean anomaly (deg) of `planet` on Schlyter day `d`. */
const meanAnomalyDeg = (planet: PlanetKey, d: number): number =>
  normDeg(at(ELEMENTS[planet].meanAnomaly, d));

/**
 * Corrections to the heliocentric longitude and latitude (deg) of Jupiter
 * and Saturn from their mutual attraction (Schlyter: "the great Jupiter–Saturn
 * term" and the next largest); none for the inner planets (< 0.01°).
 */
function perturbationDeg(planet: PlanetKey, d: number): { lon: number; lat: number } {
  if (planet !== "jupiter" && planet !== "saturn") return { lon: 0, lat: 0 };
  const Mj = meanAnomalyDeg("jupiter", d);
  const Ms = meanAnomalyDeg("saturn", d);
  if (planet === "jupiter") {
    return {
      lon:
        -0.332 * sinD(2 * Mj - 5 * Ms - 67.6) -
        0.056 * sinD(2 * Mj - 2 * Ms + 21) +
        0.042 * sinD(3 * Mj - 5 * Ms + 21) -
        0.036 * sinD(Mj - 2 * Ms) +
        0.022 * cosD(Mj - Ms) +
        0.023 * sinD(2 * Mj - 3 * Ms + 52) -
        0.016 * sinD(Mj - 5 * Ms - 69),
      lat: 0,
    };
  }
  return {
    lon:
      0.812 * sinD(2 * Mj - 5 * Ms - 67.6) -
      0.229 * cosD(2 * Mj - 4 * Ms - 2) +
      0.119 * sinD(Mj - 2 * Ms - 3) +
      0.046 * sinD(2 * Mj - 6 * Ms - 69) +
      0.014 * sinD(Mj - 3 * Ms + 32),
    lat: -0.02 * cosD(2 * Mj - 4 * Ms - 2) + 0.018 * sinD(2 * Mj - 6 * Ms - 49),
  };
}

/** Position of `planet` relative to the Sun's centre at `tMs`, AU, ecliptic frame of date. */
export function planetHeliocentricAu(planet: PlanetKey, tMs: number): Vec3 {
  const d = schlyterDay(tMs);
  const el = ELEMENTS[planet];
  const N = at(el.node, d) * R;
  const i = at(el.incl, d) * R;
  const w = at(el.argPeri, d);
  const e = at(el.ecc, d);
  const M = meanAnomalyDeg(planet, d) * R;
  // Kepler's equation E − e·sin E = M (radians), Newton's method from E = M + e·sin M.
  let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
  for (let k = 0; k < 5; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xv = el.a * (Math.cos(E) - e);
  const yv = el.a * Math.sqrt(1 - e * e) * Math.sin(E);
  const r = Math.hypot(xv, yv);
  const u = Math.atan2(yv, xv) + w * R;
  // From the orbital plane into the ecliptic: rotate by w + v, tilt by i, turn by N.
  let lon = Math.atan2(
    Math.sin(N) * Math.cos(u) + Math.cos(N) * Math.sin(u) * Math.cos(i),
    Math.cos(N) * Math.cos(u) - Math.sin(N) * Math.sin(u) * Math.cos(i),
  );
  let lat = Math.asin(Math.sin(u) * Math.sin(i));
  const p = perturbationDeg(planet, d);
  lon += p.lon * R;
  lat += p.lat * R;
  return [r * Math.cos(lat) * Math.cos(lon), r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat)];
}

/** A planet as seen from the Earth's centre. */
export interface PlanetGeocentric {
  /** Position relative to the Earth's centre, AU, ecliptic frame of date (geometric). */
  au: Vec3;
  /** Visual magnitude (smaller = brighter; Venus ≈ −4, Saturn ≈ +1). */
  mag: number;
}

/** Inclination of Saturn's rings to the ecliptic and their ascending node (Schlyter), deg. */
const SATURN_RING_INCL_DEG = 28.06;
const saturnRingNodeDeg = (d: number): number => 169.51 + 3.82e-5 * d;

/**
 * Where `planet` stands as seen from the Earth's centre at `tMs`, and how
 * bright it is: Schlyter's magnitude from the distances to the Sun (r) and
 * the Earth (Δ) and the phase angle FV (Sun–planet–Earth), plus the
 * brightening by Saturn's rings when they are open towards us.
 */
export function planetGeocentric(planet: PlanetKey, tMs: number): PlanetGeocentric {
  const helio = planetHeliocentricAu(planet, tMs);
  const sun = sunGeocentricAu(tMs);
  const au = add(helio, sun);
  const r = Math.hypot(...helio);
  const delta = Math.hypot(...au);
  const s = Math.hypot(...sun);
  const cosFv = (r * r + delta * delta - s * s) / (2 * r * delta);
  const fv = Math.acos(Math.max(-1, Math.min(1, cosFv))) / R;
  const [base, c1, c3, c6] = ELEMENTS[planet].mag;
  let mag = base + 5 * Math.log10(r * delta) + c1 * fv + c3 * fv ** 3 + c6 * fv ** 6;
  if (planet === "saturn") {
    // Tilt B of the rings towards the Earth from Saturn's geocentric longitude and latitude.
    const geo = cartesianToEcliptic(au);
    const ir = SATURN_RING_INCL_DEG;
    const sinB =
      sinD(geo.latDeg) * cosD(ir) -
      cosD(geo.latDeg) * sinD(ir) * sinD(geo.lonDeg - saturnRingNodeDeg(schlyterDay(tMs)));
    mag += -2.6 * Math.abs(sinB) + 1.2 * sinB * sinB;
  }
  return { au, mag };
}
