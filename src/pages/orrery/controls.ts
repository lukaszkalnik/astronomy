/**
 * Controls and text output of the 3D model page (tasks 0027, 0028): play /
 * pause, speed, date and time inputs, "now", the view presets and the
 * keyboard on the figure, the readout of the moment and the Moon's phase,
 * the scale badge and the figure's aria-label. Controls only change the
 * state through `update()` / `moveCamera()`; texts are written from the state.
 */
import { byId } from "../../i18n/dom";
import { earthHeliocentricAu, type MoonPhaseKey } from "../../lib/astro";
import { cameraAfterKey, earthViewCamera, systemViewCamera, targetBlend } from "./camera";
import type { Text } from "./i18n";
import { isTrueScale, scaleForCamera } from "./scale";
import { moonPhaseAt } from "./scene";
import { clampTime, parseSpeed, type OrbitCamera, type OrreryState } from "./state";
import { dateInputValue, parseDateTimeInputs, timeInputValue } from "./timeInput";

const PHASE_KEYS = {
  new: "phaseNew",
  waxingCrescent: "phaseWaxingCrescent",
  firstQuarter: "phaseFirstQuarter",
  waxingGibbous: "phaseWaxingGibbous",
  full: "phaseFull",
  waningGibbous: "phaseWaningGibbous",
  lastQuarter: "phaseLastQuarter",
  waningCrescent: "phaseWaningCrescent",
} as const satisfies Record<MoonPhaseKey, string>;

/** Below this elevation (deg, either side) the figure's label says "seen edge-on". */
const SIDE_EDGE_DEG = 10;

export interface ControlsDeps {
  tx: Text;
  getState(): OrreryState;
  /**
   * Apply a change made by the visitor. `timeSet` is true when the visitor
   * chose a moment (date, time, "now"): the address bar follows it.
   */
  update(next: OrreryState, timeSet: boolean): void;
  /** Move the camera (chosen by the visitor): `animate` for presets, false for single key steps. */
  moveCamera(to: OrbitCamera, animate: boolean): void;
  /** Date.now(), passed in so the page's clock can be faked in tests. */
  now(): number;
}

export interface Controls {
  /** Write the readout, badge, button and inputs for the current state (cheap when nothing changed). */
  show(st: OrreryState): void;
}

/** Set a text or attribute only when it changed (called every frame while time runs). */
function setText(el: Element, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}
function setAttr(el: Element, name: string, value: string): void {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}

export function wireControls(deps: ControlsDeps): Controls {
  const { tx } = deps;
  const el = {
    canvas: byId("scene", HTMLCanvasElement),
    badge: byId("scaleBadge", HTMLParagraphElement),
    when: byId("whenTxt", HTMLElement),
    phase: byId("phaseTxt", HTMLElement),
    play: byId("play", HTMLButtonElement),
    now: byId("now", HTMLButtonElement),
    speed: byId("speed", HTMLSelectElement),
    date: byId("date", HTMLInputElement),
    time: byId("time", HTMLInputElement),
    viewSystem: byId("viewSystem", HTMLButtonElement),
    viewEarth: byId("viewEarth", HTMLButtonElement),
  };

  // View presets (task 0028): the system view fits the figure's current shape.
  el.viewSystem.addEventListener("click", () => {
    const aspect = el.canvas.clientWidth / Math.max(1, el.canvas.clientHeight);
    deps.moveCamera(systemViewCamera(aspect), true);
  });
  el.viewEarth.addEventListener("click", () => {
    deps.moveCamera(earthViewCamera(earthHeliocentricAu(deps.getState().tMs)), true);
  });
  // Keyboard alternative to dragging and zooming on the focused figure.
  el.canvas.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const next = cameraAfterKey(deps.getState().camera, e.key);
    if (!next) return;
    e.preventDefault();
    deps.moveCamera(next, false);
  });

  el.play.addEventListener("click", () => {
    const st = deps.getState();
    deps.update({ ...st, playing: !st.playing }, false);
  });
  el.now.addEventListener("click", () => {
    deps.update({ ...deps.getState(), tMs: clampTime(deps.now()) }, true);
  });
  el.speed.addEventListener("change", () => {
    const speed = parseSpeed(el.speed.value);
    if (speed) deps.update({ ...deps.getState(), speed }, false);
  });
  const onDateTime = (): void => {
    const tMs = parseDateTimeInputs(el.date.value, el.time.value);
    // An incomplete or invalid entry (while typing) is left alone until it is valid.
    if (tMs !== null) deps.update({ ...deps.getState(), tMs: clampTime(tMs) }, true);
  };
  el.date.addEventListener("change", onDateTime);
  el.time.addEventListener("change", onDateTime);

  return {
    show(st) {
      const { t, fmt } = tx;
      const when = t("dateTime", { date: fmt.longDate(st.tMs), time: fmt.time(st.tMs) });
      const phase = t(PHASE_KEYS[moonPhaseAt(st.tMs)]);
      const sc = scaleForCamera(st.camera);
      const scale = isTrueScale(sc)
        ? t("scaleTrue")
        : t("scaleNotTrue", {
            sun: fmt.integer(sc.factors.sun),
            body: fmt.integer(sc.factors.body),
            distance: fmt.integer(sc.factors.moonDistance),
          });
      setText(el.when, when);
      setText(el.phase, phase);
      setText(el.badge, scale);
      setText(el.play, t(st.playing ? "pause" : "play"));
      const el0 = st.camera.elevationDeg;
      const side = t(
        el0 >= SIDE_EDGE_DEG ? "sideAbove" : el0 <= -SIDE_EDGE_DEG ? "sideBelow" : "sideEdge",
      );
      const view = t(targetBlend(st.camera.distance) >= 0.5 ? "viewAriaEarth" : "viewAriaSystem", {
        side,
      });
      setAttr(
        el.canvas,
        "aria-label",
        t("sceneAria", {
          when,
          view,
          phase,
          scale: `${scale}.`,
          motion: t(st.playing ? "sceneAriaPlaying" : "sceneAriaPaused"),
        }),
      );
      if (el.speed.value !== st.speed) el.speed.value = st.speed;
      // Leave an input alone while the visitor is typing in it.
      const focused = document.activeElement;
      const date = dateInputValue(st.tMs);
      const time = timeInputValue(st.tMs);
      if (focused !== el.date && el.date.value !== date) el.date.value = date;
      if (focused !== el.time && el.time.value !== time) el.time.value = time;
    },
  };
}
