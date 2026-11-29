/** Renders the whole page from state: controls, readouts and the three figures. */

import {
  findLunarPhase,
  localDayStartMs,
  LUNAR_PHASE_DEG,
  moonPhaseName,
  MS_PER_DAY as D,
  sunMoonPosition,
} from "../../lib/astro";
import type { Elements } from "./elements";
import { latitudeText, PHASE_KEYS, type Text } from "./i18n";
import { PLACES } from "./places";
import { drawCycle, type CycleLayout } from "./render/cycle";
import { moonIcon } from "./render/phaseIcon";
import { drawSky } from "./render/sky";
import { maxBy, MOON_STEP_MS } from "./render/skyGeometry";
import { drawYear, type YearLayout } from "./render/year";
import type { MoonPathState } from "./state";

/** Layouts of the clickable charts from the last render that had a size. */
export interface Layouts {
  year: YearLayout | null;
  cycle: CycleLayout | null;
}

const pad = (n: number): string => String(n).padStart(2, "0");

export function update(el: Elements, st: MoonPathState, layouts: Layouts, tx: Text): void {
  const { t, fmt } = tx;
  const o = new Date(st.tMs);
  const now = sunMoonPosition(st.tMs, st.latDeg, st.lonDeg);
  el.date.value = `${o.getFullYear()}-${pad(o.getMonth() + 1)}-${pad(o.getDate())}`;
  el.time.value = String(o.getHours() * 60 + o.getMinutes());
  el.timeLbl.textContent = fmt.time(st.tMs);
  el.time.setAttribute("aria-valuetext", el.timeLbl.textContent);
  el.doy.value = String(
    Math.round((localDayStartMs(st.tMs) - new Date(o.getFullYear(), 0, 1).getTime()) / D),
  );
  el.lat.value = String(st.latDeg);
  el.latLbl.textContent = latitudeText(tx, st.latDeg);
  el.lat.setAttribute("aria-valuetext", el.latLbl.textContent);
  // Day of the year: read out as the date it stands for (task 0009).
  el.doy.setAttribute("aria-valuetext", fmt.date(st.tMs));
  const placeIndex = PLACES.findIndex((p) => p.latDeg === st.latDeg && p.lonDeg === st.lonDeg);
  el.place.value = placeIndex < 0 ? "x" : String(placeIndex);
  el.when.textContent = t("when", { date: fmt.longDate(st.tMs), time: fmt.time(st.tMs) });

  const sky = drawSky(el.sky, st, tx);
  if (sky) {
    const m = sky.dayMoonMax.moon;
    el.moonMax.textContent = fmt.deg(m.altDeg);
    el.moonMaxT.textContent =
      m.altDeg > 0
        ? t("moonMaxAt", {
            time: fmt.time(
              localDayStartMs(st.tMs) + sky.dayPts.indexOf(sky.dayMoonMax) * MOON_STEP_MS,
            ),
          })
        : t("moonNeverRises");
    el.sunMax.textContent = fmt.deg(maxBy(sky.dayPts, (q) => q.sun.altDeg).sun.altDeg);
  }
  const altitude = (altDeg: number): string =>
    altDeg > 0 ? t("altitudeUp", { deg: fmt.deg(altDeg) }) : t("belowHorizon");
  el.moonNow.textContent = altitude(now.moon.altDeg);
  el.sunNow.textContent = altitude(now.sun.altDeg);
  const illum = now.illuminatedFraction;
  el.phaseTxt.textContent = t("phaseWithPercent", {
    phase: t(PHASE_KEYS[moonPhaseName(illum, now.waxing)]),
    // Whole percent, rounded like the legacy page (Math.round).
    percent: fmt.percent(Math.round(illum * 100) / 100),
  });
  el.phase.replaceChildren(moonIcon(38, 38, 32, illum, now.waxing, st.latDeg));
  // Figure labels follow the state for screen readers (task 0009).
  el.phase.setAttribute("aria-label", t("phaseAriaNow", { phase: el.phaseTxt.textContent }));
  el.sky.setAttribute(
    "aria-label",
    t("skyAriaNow", {
      sky: t("skyAria"),
      when: el.when.textContent,
      moon: el.moonNow.textContent,
      sun: el.sunNow.textContent,
    }),
  );
  el.nf.textContent = fmt.date(findLunarPhase(st.tMs, LUNAR_PHASE_DEG.full, 1));
  layouts.year = drawYear(el.year, st, tx) ?? layouts.year;
  layouts.cycle = drawCycle(el.cyc, st, tx) ?? layouts.cycle;
}
