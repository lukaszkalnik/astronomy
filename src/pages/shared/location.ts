/**
 * The observer's place, shared by the pages that show the sky of a place
 * (moon path, orrery surface view – task 0029): the preset list, the
 * `localStorage` entry (one place for the whole site) and the URL
 * parameters `place` / `lat` / `lon` (task 0010). Task 0012 adds
 * geolocation and free coordinates here, for both pages at once.
 *
 * Every value from outside (storage, URL) is validated: type, finiteness,
 * range, allow-list for the slug; anything else falls back to the default.
 */
import type { CommonCatalog } from "../../i18n/common";
import type { StringKey } from "../../i18n/translate";
import { formatDecimalParam, parseDecimalParam, parseSlugParam } from "../../lib/urlState";

export interface Location {
  /** Latitude, degrees, north positive. */
  latDeg: number;
  /** Longitude, degrees, east positive. */
  lonDeg: number;
}

export interface Place extends Location {
  /** URL slug (`?place=…`): lowercase English, stable. */
  slug: string;
  /** Catalog key (common namespace) of the display name. */
  nameKey: StringKey<CommonCatalog>;
}

/** Preset places of the place menus. Longitude east positive. */
export const PLACES: readonly Place[] = [
  { slug: "cologne", nameKey: "placeCologne", latDeg: 50.94, lonDeg: 6.96 },
  { slug: "gliwice", nameKey: "placeGliwice", latDeg: 50.29, lonDeg: 18.67 },
  { slug: "north-cape", nameKey: "placeNorthCape", latDeg: 71.17, lonDeg: 25.78 },
  { slug: "rome", nameKey: "placeRome", latDeg: 41.9, lonDeg: 12.5 },
  { slug: "cairo", nameKey: "placeCairo", latDeg: 30.04, lonDeg: 31.24 },
  { slug: "quito", nameKey: "placeQuito", latDeg: -0.18, lonDeg: -78.47 },
  { slug: "sydney", nameKey: "placeSydney", latDeg: -33.87, lonDeg: 151.21 },
];

/** Cologne. */
export const DEFAULT_LOCATION: Readonly<Location> = { latDeg: 50.94, lonDeg: 6.96 };

/** localStorage key; the value is `{"lat":…,"lon":…}`. */
export const STORAGE_KEY = "site.location";

/** Value of the place menu's entry for a place that is not a preset. */
export const CUSTOM_PLACE_VALUE = "x";

function isNumberIn(v: unknown, min: number, max: number): v is number {
  return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
}

/** Parse the stored location; anything invalid gives the default (Cologne). */
export function parseStoredLocation(raw: string | null): Location {
  if (raw === null) return { ...DEFAULT_LOCATION };
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { ...DEFAULT_LOCATION };
  }
  if (typeof value !== "object" || value === null) return { ...DEFAULT_LOCATION };
  const lat: unknown = (value as Record<string, unknown>)["lat"];
  const lon: unknown = (value as Record<string, unknown>)["lon"];
  if (!isNumberIn(lat, -90, 90) || !isNumberIn(lon, -180, 180)) return { ...DEFAULT_LOCATION };
  return { latDeg: lat, lonDeg: lon };
}

export function serializeLocation(loc: Location): string {
  return JSON.stringify({ lat: loc.latDeg, lon: loc.lonDeg });
}

/** Storage access can throw (private mode, blocked storage). */
function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadLocation(): Location {
  try {
    return parseStoredLocation(storage()?.getItem(STORAGE_KEY) ?? null);
  } catch {
    return { ...DEFAULT_LOCATION };
  }
}

export function saveLocation(loc: Location): void {
  try {
    storage()?.setItem(STORAGE_KEY, serializeLocation(loc));
  } catch {
    // Not persisted – the page still works.
  }
}

/** The preset at exactly this location, if any. */
export function presetAt(loc: Location): Place | undefined {
  return PLACES.find((p) => p.latDeg === loc.latDeg && p.lonDeg === loc.lonDeg);
}

/** The place menu's value for a location: the preset's index, or `CUSTOM_PLACE_VALUE`. */
export function placeMenuValue(loc: Location): string {
  const i = PLACES.findIndex((p) => p.latDeg === loc.latDeg && p.lonDeg === loc.lonDeg);
  return i < 0 ? CUSTOM_PLACE_VALUE : String(i);
}

/** The preset chosen in the place menu (`value` from the form), or null. */
export function placeFromMenu(value: unknown): Place | null {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return null;
  return PLACES[Number(value)] ?? null;
}

/**
 * Fill a place menu: the presets (names via `name`) plus a disabled entry
 * `customLabel`, shown while the location is not a preset.
 */
export function fillPlaces(
  select: HTMLSelectElement,
  name: (key: StringKey<CommonCatalog>) => string,
  customLabel: string,
): void {
  const options = PLACES.map((p, i) => new Option(name(p.nameKey), String(i)));
  const custom = new Option(customLabel, CUSTOM_PLACE_VALUE);
  custom.disabled = true;
  select.replaceChildren(...options, custom);
}

const PLACE_SLUGS = PLACES.map((p) => p.slug);

/**
 * `place` (a preset slug) and `lat` (−90…90) / `lon` (−180…180) from the URL.
 * `lat` / `lon` win over `place`; each is taken on its own, so the result may
 * hold only one of them (the caller fills the other).
 */
export function parseLocationParams(q: URLSearchParams): Partial<Location> {
  const out: Partial<Location> = {};
  const slug = parseSlugParam(q.get("place"), PLACE_SLUGS);
  const place = PLACES.find((p) => p.slug === slug);
  if (place) {
    out.latDeg = place.latDeg;
    out.lonDeg = place.lonDeg;
  }
  const latDeg = parseDecimalParam(q.get("lat"), -90, 90);
  if (latDeg !== null) out.latDeg = latDeg;
  const lonDeg = parseDecimalParam(q.get("lon"), -180, 180);
  if (lonDeg !== null) out.lonDeg = lonDeg;
  return out;
}

/** URL parameters for a location: `place` for a preset, else `lat` / `lon` (2 decimals). */
export function locationParams(loc: Location): [string, string][] {
  const place = presetAt(loc);
  if (place) return [["place", place.slug]];
  return [
    ["lat", formatDecimalParam(loc.latDeg, 2)],
    ["lon", formatDecimalParam(loc.lonDeg, 2)],
  ];
}
