/** Readouts and the figures that change only with the state (not every animation frame). */

import { showView } from "./controls";
import type { Elements } from "./elements";
import type { Text } from "./i18n";
import { approxDateForEclLon, sameEclLon } from "./orbitGeometry";
import { drawOrbit } from "./render/orbit";
import { drawSky } from "./render/sky";
import { sceneOf, SAME_AS_EQUINOX_DEG } from "./scene";
import { stageName } from "./slopeCamera";
import type { SunsetState } from "./state";
import type { Theme } from "./theme";

const NO_VALUE = "—";

/** Value plus a small unit: `12,34 <small>min</small>` built from nodes, no HTML strings. */
function setValue(el: HTMLElement, value: string, unit: string, space = true): void {
  const small = document.createElement("small");
  small.textContent = unit;
  el.replaceChildren(space ? `${value} ` : value, small);
}

/**
 * Redraw everything for `st`. `skyLabels` remembers where the sky figure's
 * labels were in the last frame, so they keep their spots (task 0052).
 */
export function update(
  el: Elements,
  st: SunsetState,
  c: Theme,
  tx: Text,
  skyLabels?: Map<string, string>,
): void {
  const { t, fmt } = tx;
  const scene = sceneOf(st);
  const { eq, sel, declDeg: d } = scene;

  const latText = t("latValue", { lat: fmt.decimal(st.latDeg, 1) });
  el.latVal.textContent = latText;
  // Screen readers announce "51,0° N" instead of the raw slider value (task 0009).
  el.lat.setAttribute("aria-valuetext", latText);
  // Figure labels follow the state for screen readers (task 0009).
  el.sky.setAttribute(
    "aria-label",
    t("skyAriaNow", {
      sky: t("skyAria"),
      lat: latText,
      deg: fmt.decimal(d, 1),
      stage: t(
        stageName(st.view) === "side"
          ? "viewSide"
          : stageName(st.view) === "fly"
            ? "viewFly"
            : "viewObserver",
      ),
    }),
  );
  const eqMin = eq.state === "ok" ? fmt.decimal(eq.durationMin, 2) : NO_VALUE;
  el.horizon.setAttribute(
    "aria-label",
    sel.state === "ok"
      ? t("horizonAria", { eq: eqMin, sel: fmt.decimal(sel.durationMin, 2) })
      : t("horizonAriaNoSunset", { eq: eqMin }),
  );
  // The orbit figure is a slider (task 0009): its value for screen readers.
  el.orbit.setAttribute("aria-valuenow", String(Math.round(st.eclLonDeg)));
  el.orbit.setAttribute(
    "aria-valuetext",
    t("orbitValue", {
      date: fmt.dayMonth(approxDateForEclLon(st.eclLonDeg).getTime()),
      lam: fmt.integer(Math.round(st.eclLonDeg)),
      deg: fmt.decimal(d, 1),
    }),
  );
  el.dLabel.textContent = `δ = ${fmt.decimal(d, 1)}°`;
  if (eq.state === "ok") setValue(el.durEq, fmt.decimal(eq.durationMin, 2), t("unitMinutes"));
  else el.durEq.textContent = NO_VALUE;

  el.warn.classList.toggle("on", sel.state !== "ok");
  if (sel.state === "midnight") {
    el.warn.textContent = t("warnMidnightSun");
  } else if (sel.state === "night") {
    el.warn.textContent = t("warnPolarNight");
  } else {
    el.warn.textContent = "";
  }

  if (sel.state === "ok") {
    setValue(el.durSel, fmt.decimal(sel.durationMin, 2), t("unitMinutes"));
    setValue(el.gam, fmt.decimal(sel.gammaDeg, 1), "°", false);
    setValue(el.rate, fmt.decimal(sel.rateDegPerHour, 2), t("unitDegPerHour"));
    setValue(el.az, fmt.decimal(sel.azSetDeg, 1), t("unitAzimuth"), false);
    el.factor.textContent =
      eq.state === "ok" ? `× ${fmt.decimal(sel.durationMin / eq.durationMin, 2)}` : NO_VALUE;
    el.factorCap.textContent =
      Math.abs(d) < SAME_AS_EQUINOX_DEG ? t("factorSame") : t("factorLonger");
  } else {
    for (const v of [el.durSel, el.gam, el.rate, el.az]) v.textContent = NO_VALUE;
    el.factor.textContent = "∞";
    el.factorCap.textContent = t("factorNone");
  }

  for (const chip of el.seasonChips) {
    chip.button.setAttribute("aria-pressed", String(sameEclLon(st.eclLonDeg, chip.value)));
  }

  showView(el, st);
  const stage = stageName(st.view);
  el.view.setAttribute(
    "aria-valuetext",
    t(stage === "side" ? "viewSide" : stage === "fly" ? "viewFly" : "viewObserver"),
  );
  drawOrbit(el.orbit, st, scene, c, tx);
  drawSky(el.sky, st, scene, c, tx, skyLabels);
}
