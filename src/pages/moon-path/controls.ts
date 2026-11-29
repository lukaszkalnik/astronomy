/** Event wiring: every handler updates the state, then calls `render()`. */

import {
  findLunarPhase,
  localDayStartMs,
  LUNAR_PHASE_DEG,
  MS_PER_DAY as D,
  MS_PER_HOUR as H,
  MS_PER_MINUTE,
} from "../../lib/astro";
import type { Elements } from "./elements";
import type { Text } from "./i18n";
import { PLACES } from "./places";
import { timeAt } from "./render/cycle";
import { dayAt } from "./render/year";
import { saveLocation, type MoonPathState } from "./state";
import type { Layouts } from "./update";

const PLAY_INTERVAL_MS = 160;

/** The local date of `dateMs` with the local clock time of `clockMs`. */
function withClockOf(dateMs: number, clockMs: number): number {
  const o = new Date(clockMs);
  const n = new Date(dateMs);
  return new Date(
    n.getFullYear(),
    n.getMonth(),
    n.getDate(),
    o.getHours(),
    o.getMinutes(),
  ).getTime();
}

/** Round to the 5-minute grid of the time slider. */
const toSliderGrid = (tMs: number): number => Math.round(tMs / 300_000) * 300_000;

/** Fill the place menu: presets plus a disabled "custom latitude" entry. */
export function fillPlaces(select: HTMLSelectElement, tx: Text): void {
  const options = PLACES.map((p, i) => new Option(tx.t(p.nameKey), String(i)));
  const custom = new Option(tx.t("customLatitude"), "x");
  custom.disabled = true;
  select.replaceChildren(...options, custom);
}

export function wireControls(
  el: Elements,
  st: MoonPathState,
  layouts: Layouts,
  render: () => void,
  nowMs: () => number,
  tx: Text,
): void {
  /** Show the moment `tMs`; the address bar then carries it (`?d=`). */
  const setTime = (tMs: number): void => {
    st.tMs = tMs;
    st.timeInUrl = true;
    render();
  };
  const setLocation = (latDeg: number, lonDeg: number): void => {
    st.latDeg = latDeg;
    st.lonDeg = lonDeg;
    saveLocation(st);
    render();
  };

  el.place.addEventListener("change", () => {
    const p = PLACES[Number(el.place.value)];
    if (p) setLocation(p.latDeg, p.lonDeg);
  });
  // Latitude slider keeps the longitude of the current place (as before).
  el.lat.addEventListener("input", () => setLocation(Number(el.lat.value), st.lonDeg));

  el.date.addEventListener("change", () => {
    const v = el.date.value.split("-").map(Number);
    const [y, m, d] = v;
    if (v.length < 3 || !y || m === undefined || d === undefined) return;
    const o = new Date(st.tMs);
    setTime(new Date(y, m - 1, d, o.getHours(), o.getMinutes()).getTime());
  });
  el.time.addEventListener("input", () => {
    setTime(localDayStartMs(st.tMs) + Number(el.time.value) * MS_PER_MINUTE);
  });
  el.doy.addEventListener("input", () => {
    const o = new Date(st.tMs);
    setTime(
      new Date(
        o.getFullYear(),
        0,
        1 + Number(el.doy.value),
        o.getHours(),
        o.getMinutes(),
      ).getTime(),
    );
  });

  el.nextFull.addEventListener("click", () => {
    setTime(toSliderGrid(findLunarPhase(st.tMs + 12 * H, LUNAR_PHASE_DEG.full, 1)));
  });
  el.prevFull.addEventListener("click", () => {
    setTime(toSliderGrid(findLunarPhase(st.tMs - 12 * H, LUNAR_PHASE_DEG.full, -1)));
  });
  el.minus.addEventListener("click", () => {
    setTime(withClockOf(st.tMs - D, st.tMs));
  });
  el.plus.addEventListener("click", () => {
    setTime(withClockOf(st.tMs + D, st.tMs));
  });
  el.now.addEventListener("click", () => {
    // Back to "now": the link no longer pins a moment.
    st.tMs = nowMs();
    st.timeInUrl = false;
    render();
  });
  el.play.addEventListener("click", () => {
    if (st.playTimer !== null) {
      clearInterval(st.playTimer);
      st.playTimer = null;
      el.play.textContent = tx.t("play");
    } else {
      st.playTimer = window.setInterval(() => {
        setTime(withClockOf(st.tMs + D, st.tMs));
      }, PLAY_INTERVAL_MS);
      el.play.textContent = tx.t("stop");
    }
  });

  el.year.addEventListener("click", (e) => {
    const layout = layouts.year;
    if (!layout) return;
    const d = dayAt(layout, e.clientX - el.year.getBoundingClientRect().left);
    if (d === null) return;
    const o = new Date(st.tMs);
    setTime(new Date(layout.year, 0, 1 + d, o.getHours(), o.getMinutes()).getTime());
  });
  el.cyc.addEventListener("click", (e) => {
    const layout = layouts.cycle;
    if (!layout) return;
    const tt = timeAt(layout, e.clientX - el.cyc.getBoundingClientRect().left);
    if (tt === null) return;
    setTime(withClockOf(tt, st.tMs));
  });
}
