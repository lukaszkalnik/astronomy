/**
 * "Things to try" (task 0030): each button of the page's tour sets a view
 * and a speed and lets time run – one day (the Earth turns: sunrise and
 * sunset), one month (the Moon's phases), one year (the tilted axis: the
 * seasons) and the 18.6 years in which the Moon's orbit turns. Also the
 * "Stand on the Earth" view (task 0029). Pure, unit-tested.
 */
import { earthHeliocentricAu, observerFrame } from "../../lib/astro";
import { earthCamera, systemViewCamera } from "./camera";
import { landingLook, skyAt } from "./sky";
import type { OrreryState, SpeedKey } from "./state";
import { orbitView, surfaceView, type SurfaceLook, type ViewState } from "./view";

export const TOUR_KEYS = ["day", "dayGround", "month", "year", "nodes"] as const;
export type TourKey = (typeof TOUR_KEYS)[number];

/** A tour key from a `data-tour` attribute, or null (allow-list). */
export function parseTour(raw: unknown): TourKey | null {
  return typeof raw === "string" && (TOUR_KEYS as readonly string[]).includes(raw)
    ? (raw as TourKey)
    : null;
}

/**
 * Where the observer would look on landing now in a figure of `aspect`
 * (width / height): towards the Sun or the Moon, the sky filling most of the
 * figure (see sky.ts).
 */
export function landingFor(st: OrreryState, aspect: number): SurfaceLook {
  const { latDeg, lonDeg } = st.location;
  return landingLook(skyAt(st.tMs, observerFrame(st.tMs, latDeg, lonDeg)), latDeg, aspect);
}

/**
 * "Stand on the Earth": on the surface at the chosen place, looking as on
 * landing; the orbit camera above the place (for zooming out again).
 */
export function standOnEarthView(st: OrreryState, aspect: number): ViewState {
  const { latDeg, lonDeg } = st.location;
  const [x, y, z] = observerFrame(st.tMs, latDeg, lonDeg).up;
  const orbit = {
    distance: 0,
    azimuthDeg: (Math.atan2(y, x) * 180) / Math.PI,
    elevationDeg: (Math.asin(z) * 180) / Math.PI,
  };
  return surfaceView(orbit, landingFor(st, aspect));
}

/**
 * Close to the Earth, seen from the side (90° from the Sun): the day–night
 * boundary runs down the middle of the disc, and the observer's dot turns
 * across it once a day. From this side (clockwise from the Sun, seen from
 * the north) the boundary in front is the morning one: places on it are
 * turning into the sunlight – the Sun rises there.
 */
export const DAY_CAMERA = { distanceAu: 0.003, fromSunDeg: -90, elevationDeg: 20 };
/** High above the Earth: the whole (enlarged) Moon orbit, the Moon's lit half always towards the Sun. */
export const MONTH_CAMERA = { distanceAu: 0.3, fromSunDeg: 50, elevationDeg: 80 };
/** Almost edge-on to the Earth's orbit, so the Moon's orbit shows its 5° tilt. */
export const NODES_CAMERA = { distanceAu: 0.3, fromSunDeg: 90, elevationDeg: 2 };

/** The view and speed of a tour, for the state `st` and a figure of `aspect` (width / height). */
export function tourView(
  key: TourKey,
  st: OrreryState,
  aspect: number,
): { view: ViewState; speed: SpeedKey } {
  const earth = earthHeliocentricAu(st.tMs);
  const around = (c: typeof DAY_CAMERA): ViewState =>
    orbitView(earthCamera(earth, c.distanceAu, c.fromSunDeg, c.elevationDeg), st.view.look);
  switch (key) {
    case "day":
      return { view: around(DAY_CAMERA), speed: "hour" };
    case "dayGround":
      return { view: standOnEarthView(st, aspect), speed: "hour" };
    case "month":
      return { view: around(MONTH_CAMERA), speed: "day" };
    case "year":
      return { view: orbitView(systemViewCamera(aspect), st.view.look), speed: "week" };
    case "nodes":
      return { view: around(NODES_CAMERA), speed: "month" };
  }
}
