/**
 * Controls and text output of the 3D model page (tasks 0027–0029): play /
 * pause, speed, date and time inputs, "now", the view presets, the "enlarge"
 * switch, the place menu and the keyboard on the figure; the readout of the
 * moment, the Moon's phase and where the Sun and the Moon stand; the scale
 * badge and the figure's aria-label. Controls only change the state through
 * `update()` / `moveCamera()`; texts are written from the state.
 */
import { byId } from "../../i18n/dom";
import {
  earthHeliocentricAu,
  planetPosition,
  PLANETS,
  sunMoonPosition,
  type Horizontal,
  type MoonPhaseKey,
} from "../../lib/astro";
import { fillPlaces, placeFromMenu, placeMenuValue, presetAt } from "../shared/location";
import { moonIcon } from "../shared/phaseIcon";
import { earthViewCamera, systemViewCamera, targetBlend } from "./camera";
import { compassKey, directionKey } from "./compass";
import type { Text } from "./i18n";
import { isTrueScale, scaleForCamera } from "./scale";
import { moonPhaseAt } from "./scene";
import { PLANET_TEXT } from "./planetText";
import { planetLabelled, skyKind, skyLight, starVisibility } from "./sky";
import { clampTime, parseSpeed, type OrreryState } from "./state";
import { dateInputValue, parseDateTimeInputs, timeInputValue } from "./timeInput";
import { landingFor, parseTour, standOnEarthView, tourView } from "./tours";
import { onSurface, orbitView, viewAfterKey, type SurfaceLook, type ViewState } from "./view";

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

const SKY_KEYS = { day: "skyDay", twilight: "skyTwilight", night: "skyNight" } as const;

/**
 * While time runs, the figure's aria-label changes at most this often (ms) –
 * it is long, and would change every frame (task 0030); the latest text is
 * written once the wait is over. A change while time stands still (the
 * visitor's own move) is written at once.
 */
const ARIA_EVERY_MS = 1000;

/**
 * While time runs, the readout (moment, Moon phase, Sun, Moon, planets) and
 * the date and time inputs are written at most this often (ms, task 0039):
 * numbers changing every frame cannot be read, and their changing length
 * made the text jump. Paused, every change is written at once.
 */
export const READOUT_EVERY_MS = 500;

/** Below this elevation (deg, either side) the figure's label says "seen edge-on". */
const SIDE_EDGE_DEG = 10;

export interface ControlsDeps {
  tx: Text;
  getState(): OrreryState;
  /**
   * Apply a change made by the visitor. `linked` names what the address bar
   * should carry from now on: the chosen moment (date, time, "now") or place.
   * `speedChosen`: the visitor chose the speed (menu, a "things to try"
   * button) – a landing then no longer restores the speed it slowed down.
   */
  update(next: OrreryState, linked?: "time" | "place", speedChosen?: boolean): void;
  /** Move the camera (chosen by the visitor): `animate` for presets, false for single key steps. */
  moveCamera(to: ViewState, animate: boolean): void;
  /** Date.now(), passed in so the page's clock can be faked in tests. */
  now(): number;
}

export interface Controls {
  /**
   * Write the readout, badge, buttons and inputs for the current state
   * (cheap when nothing changed); `skyScale`: the size factor of the Sun and
   * the Moon in the sky as drawn (1 = true size, or no sky shown).
   */
  show(st: OrreryState, skyScale: number): void;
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
    phaseIcon: byId("phaseIcon", SVGSVGElement),
    sun: byId("sunTxt", HTMLElement),
    moon: byId("moonTxt", HTMLElement),
    planets: byId("planetsTxt", HTMLElement),
    play: byId("play", HTMLButtonElement),
    now: byId("now", HTMLButtonElement),
    speed: byId("speed", HTMLSelectElement),
    date: byId("date", HTMLInputElement),
    time: byId("time", HTMLInputElement),
    place: byId("place", HTMLSelectElement),
    viewSystem: byId("viewSystem", HTMLButtonElement),
    viewEarth: byId("viewEarth", HTMLButtonElement),
    viewSurface: byId("viewSurface", HTMLButtonElement),
    enlarge: byId("enlargeSky", HTMLButtonElement),
  };
  fillPlaces(el.place, (key) => tx.t(key), tx.t("placeCustom"));

  // View presets (tasks 0028, 0029): the system view fits the figure's current shape.
  const look = (): SurfaceLook => deps.getState().view.look;
  el.viewSystem.addEventListener("click", () => {
    const aspect = el.canvas.clientWidth / Math.max(1, el.canvas.clientHeight);
    deps.moveCamera(orbitView(systemViewCamera(aspect), look()), true);
  });
  el.viewEarth.addEventListener("click", () => {
    const earth = earthHeliocentricAu(deps.getState().tMs);
    deps.moveCamera(orbitView(earthViewCamera(earth), look()), true);
  });
  el.viewSurface.addEventListener("click", () => {
    deps.moveCamera(standOnEarthView(deps.getState()), true);
  });
  // "Things to try" (task 0030): a view and a speed, time running, the figure in sight.
  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-tour]")) {
    btn.addEventListener("click", () => {
      const key = parseTour(btn.dataset["tour"]);
      if (!key) return;
      const st = deps.getState();
      const aspect = el.canvas.clientWidth / Math.max(1, el.canvas.clientHeight);
      const { view, speed } = tourView(key, st, aspect);
      deps.update({ ...st, speed, playing: true }, undefined, true);
      deps.moveCamera(view, true);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.canvas.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
    });
  }
  el.enlarge.addEventListener("click", () => {
    const st = deps.getState();
    deps.update({ ...st, enlargeSky: !st.enlargeSky });
  });
  // Keyboard alternative to dragging and zooming on the focused figure.
  el.canvas.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const st = deps.getState();
    const next = viewAfterKey(st.view, e.key, landingFor(st));
    if (!next) return;
    e.preventDefault();
    deps.moveCamera(next, false);
  });

  el.place.addEventListener("change", () => {
    const p = placeFromMenu(el.place.value);
    if (p)
      deps.update(
        { ...deps.getState(), location: { latDeg: p.latDeg, lonDeg: p.lonDeg } },
        "place",
      );
  });
  el.play.addEventListener("click", () => {
    const st = deps.getState();
    deps.update({ ...st, playing: !st.playing });
  });
  el.now.addEventListener("click", () => {
    deps.update({ ...deps.getState(), tMs: clampTime(deps.now()) }, "time");
  });
  el.speed.addEventListener("change", () => {
    const speed = parseSpeed(el.speed.value);
    if (speed) deps.update({ ...deps.getState(), speed }, undefined, true);
  });
  const onDateTime = (): void => {
    const tMs = parseDateTimeInputs(el.date.value, el.time.value);
    // An incomplete or invalid entry (while typing) is left alone until it is valid.
    if (tMs !== null) deps.update({ ...deps.getState(), tMs: clampTime(tMs) }, "time");
  };
  el.date.addEventListener("change", onDateTime);
  el.time.addEventListener("change", onDateTime);

  /** "23° above the horizon, azimuth 145° (SE)" – numbers via Intl. */
  const bodyText = (p: Horizontal): string =>
    tx.t(p.altDeg >= 0 ? "bodyAbove" : "bodyBelow", {
      alt: tx.fmt.deg(Math.abs(p.altDeg)),
      az: tx.fmt.deg(p.azDeg),
      dir: tx.t(compassKey(p.azDeg)),
    });

  // Throttled aria-label: written now if the last write is old enough, else once the wait is over.
  let ariaAt = -Infinity;
  let ariaPending: string | null = null;
  let ariaTimer: ReturnType<typeof setTimeout> | null = null;
  const writeAria = (): void => {
    ariaTimer = null;
    if (ariaPending === null) return;
    setAttr(el.canvas, "aria-label", ariaPending);
    ariaPending = null;
    ariaAt = performance.now();
  };
  const setAria = (label: string, throttled: boolean): void => {
    if (label === el.canvas.getAttribute("aria-label")) {
      ariaPending = null;
      return;
    }
    ariaPending = label;
    const wait = ariaAt + ARIA_EVERY_MS - performance.now();
    if (!throttled || wait <= 0) writeAria();
    else ariaTimer ??= setTimeout(writeAria, wait);
  };

  /**
   * The Moon's phase as a picture (task 0039): the lit part of the disc as
   * seen from the chosen place (mirrored south of the equator), with a short
   * word – "waxing" / "waning", or the name at new and full moon. The picture's
   * label gives the full name and how much of the disc is lit.
   */
  let iconShown = "";
  const showPhase = (
    key: MoonPhaseKey,
    name: string,
    lit: number,
    waxing: boolean,
    latDeg: number,
  ): void => {
    const word =
      key === "new" || key === "full"
        ? name
        : tx.t(waxing ? "phaseShortWaxing" : "phaseShortWaning");
    setText(el.phase, word);
    const percent = Math.round(lit * 100);
    setAttr(
      el.phaseIcon,
      "aria-label",
      tx.t("phaseIconAria", { phase: name, percent: tx.fmt.percent(percent / 100) }),
    );
    // Redrawn only when the lit part visibly changes (whole percent, side, hemisphere).
    const icon = `${percent}|${waxing}|${latDeg < 0}`;
    if (icon === iconShown) return;
    iconShown = icon;
    el.phaseIcon.replaceChildren(moonIcon(12, 12, 11, percent / 100, waxing, latDeg));
  };

  /** When the readout was last written (performance.now(), ms). */
  let readoutAt = -Infinity;

  return {
    show(st, skyScale) {
      const { t, fmt } = tx;
      const v = st.view;
      const surface = onSurface(v);
      const sc = scaleForCamera(v.orbit);
      // The factor changes smoothly while zooming: whole numbers, one decimal below 2 (task 0040).
      const scale =
        skyScale > 1
          ? t("scaleSkyEnlarged", {
              factor:
                skyScale < 1.95 ? fmt.decimal(skyScale, 1) : fmt.integer(Math.round(skyScale)),
            })
          : isTrueScale(sc)
            ? t("scaleTrue")
            : t("scaleNotTrue", {
                sun: fmt.integer(sc.factors.sun),
                body: fmt.integer(sc.factors.body),
                distance: fmt.integer(sc.factors.moonDistance),
              });
      setText(el.badge, scale);
      setText(el.play, t(st.playing ? "pause" : "play"));
      el.enlarge.hidden = v.descent === 0;
      setAttr(el.enlarge, "aria-pressed", String(st.enlargeSky));
      setAttr(el.viewSurface, "aria-pressed", String(surface));
      if (el.speed.value !== st.speed) el.speed.value = st.speed;
      const placeValue = placeMenuValue(st.location);
      if (el.place.value !== placeValue) el.place.value = placeValue;

      // Readout, inputs and the figure's aria-label: throttled while time runs.
      const nowMs = performance.now();
      if (st.playing && nowMs - readoutAt < READOUT_EVERY_MS) return;
      readoutAt = nowMs;

      const when = t("dateTime", { date: fmt.longDate(st.tMs), time: fmt.time(st.tMs) });
      const { latDeg, lonDeg } = st.location;
      const pos = sunMoonPosition(st.tMs, latDeg, lonDeg);
      const phaseKey = moonPhaseAt(st.tMs);
      const phase = t(PHASE_KEYS[phaseKey]);
      const sunTxt = bodyText(pos.sun);
      const moonTxt = bodyText(pos.moon);
      // Planets above the horizon (readout), and those bright enough to show in the figure (aria-label).
      const planets = PLANETS.map((key) => ({
        name: t(PLANET_TEXT[key]),
        ...planetPosition(key, st.tMs, latDeg, lonDeg),
      }));
      const above = planets.filter((p) => p.altDeg > 0).map((p) => p.name);
      const planetsTxt = above.length
        ? t("planetsAbove", { list: fmt.list(above) })
        : t("planetsNone");
      const visibility = starVisibility(pos.sun.altDeg);
      const shining = planets.filter((p) => planetLabelled(p, visibility)).map((p) => p.name);
      setText(el.when, when);
      showPhase(phaseKey, phase, pos.illuminatedFraction, pos.waxing, latDeg);
      setText(el.sun, sunTxt);
      setText(el.moon, moonTxt);
      setText(el.planets, planetsTxt);
      const place = presetAt(st.location);
      const placeName = place ? t(place.nameKey) : t("placeCustom");
      let view: string;
      if (surface) {
        view = t("viewAriaSurface", {
          place: placeName,
          direction: t(directionKey(v.look.lookAzDeg)),
          sky: t(SKY_KEYS[skyKind(skyLight(pos.sun.altDeg))]),
          sun: sunTxt,
          moon: moonTxt,
        });
        if (shining.length) {
          view += ` ${t("viewAriaPlanets", { list: fmt.list(shining), count: shining.length })}`;
        }
      } else if (v.descent > 0) {
        view = t("viewAriaDescent", { place: placeName });
      } else {
        const e = v.orbit.elevationDeg;
        const side = t(
          e >= SIDE_EDGE_DEG ? "sideAbove" : e <= -SIDE_EDGE_DEG ? "sideBelow" : "sideEdge",
        );
        view = t(targetBlend(v.orbit.distance) >= 0.5 ? "viewAriaEarth" : "viewAriaSystem", {
          side,
        });
      }
      setAria(
        t("sceneAria", {
          when,
          view,
          phase,
          scale: `${scale}.`,
          motion: t(st.playing ? "sceneAriaPlaying" : "sceneAriaPaused"),
        }),
        st.playing,
      );
      // Leave an input alone while the visitor is typing in it.
      const focused = document.activeElement;
      const date = dateInputValue(st.tMs);
      const time = timeInputValue(st.tMs);
      if (focused !== el.date && el.date.value !== date) el.date.value = date;
      if (focused !== el.time && el.time.value !== time) el.time.value = time;
    },
  };
}
