/** Page state of the moon path page (the place and its storage: ../shared/location.ts). */

import { DEFAULT_LOCATION, loadLocation, type Location } from "../shared/location";
import type { MoonPathUrlState } from "./url";

export interface MoonPathState extends Location {
  /** Shown moment, Unix ms. */
  tMs: number;
  /** Interval id while "Tage abspielen" runs. */
  playTimer: number | null;
  /**
   * Whether the address bar carries the shown moment (`?d=`, task 0010):
   * true once the user picks a time or the URL gave one, false after "Jetzt"
   * (a page opened without `d` shows the current moment).
   */
  timeInUrl: boolean;
}

/**
 * Initial state: URL parameters win over the stored location, which wins over
 * the default (task 0010). A location from the URL is not stored until the
 * user changes it, so opening a shared link keeps one's own saved place.
 */
export function createState(nowMs: number, url: MoonPathUrlState): MoonPathState {
  const stored = url.latDeg !== undefined && url.lonDeg !== undefined ? null : loadLocation();
  return {
    tMs: url.tMs ?? nowMs,
    latDeg: url.latDeg ?? stored?.latDeg ?? DEFAULT_LOCATION.latDeg,
    lonDeg: url.lonDeg ?? stored?.lonDeg ?? DEFAULT_LOCATION.lonDeg,
    playTimer: null,
    timeInUrl: url.tMs !== undefined,
  };
}
