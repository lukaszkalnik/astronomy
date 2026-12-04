/** Event wiring: sliders, chips, play/pause, dragging the slope figure and the Earth. */

import type { Elements } from "./elements";
import type { Text } from "./i18n";
import { eclLonAfterKey, eclLonFromOrbitPoint } from "./orbitGeometry";
import { VIEW_SLIDER_MAX, viewAfterDrag, type SunsetState } from "./state";

/** Move the view slider to the state's view. */
export function showView(el: Elements, st: SunsetState): void {
  el.view.value = String(Math.round(st.view * VIEW_SLIDER_MAX));
}

function showPlaying(play: HTMLButtonElement, playing: boolean, tx: Text): void {
  play.textContent = tx.t(playing ? "pause" : "play");
  play.setAttribute("aria-pressed", String(playing));
}

/** `render` is called after every change of latitude or orbit position. */
export function wireControls(el: Elements, st: SunsetState, tx: Text, render: () => void): void {
  el.lat.addEventListener("input", () => {
    st.latDeg = Number(el.lat.value);
    st.raceMin = 0;
    render();
  });
  for (const chip of el.latChips) {
    chip.button.addEventListener("click", () => {
      st.latDeg = chip.value;
      el.lat.value = String(st.latDeg);
      st.raceMin = 0;
      render();
    });
  }
  for (const chip of el.seasonChips) {
    chip.button.addEventListener("click", () => {
      st.eclLonDeg = chip.value;
      st.raceMin = 0;
      render();
    });
  }

  showPlaying(el.play, st.playing, tx);
  el.play.addEventListener("click", () => {
    st.playing = !st.playing;
    showPlaying(el.play, st.playing, tx);
  });
  el.again.addEventListener("click", () => {
    st.raceMin = 0;
  });

  // Camera of the slope figure (task 0049): slider, or drag across the figure
  const setView = (view: number): void => {
    st.view = view;
    st.viewSet = true;
    render();
  };
  el.view.addEventListener("input", () => setView(Number(el.view.value) / VIEW_SLIDER_MAX));
  let drag: { x: number; view: number } | null = null;
  el.sky.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, view: st.view };
    el.sky.setPointerCapture(e.pointerId);
    el.sky.classList.add("drag");
  });
  el.sky.addEventListener("pointermove", (e) => {
    if (!drag) return;
    setView(viewAfterDrag(drag.view, e.clientX - drag.x, el.sky.getBoundingClientRect().width));
    showView(el, st);
  });
  const endSkyDrag = (): void => {
    drag = null;
    el.sky.classList.remove("drag");
  };
  el.sky.addEventListener("pointerup", endSkyDrag);
  el.sky.addEventListener("pointercancel", endSkyDrag);

  // Drag the Earth along its orbit
  const orbit = el.orbit;
  const setFromPointer = (e: PointerEvent): void => {
    const r = orbit.getBoundingClientRect();
    st.eclLonDeg = eclLonFromOrbitPoint(
      e.clientX - r.left - r.width / 2,
      e.clientY - r.top - r.height / 2,
    );
    st.raceMin = 0;
    render();
  };
  let orbitDrag = false;
  orbit.addEventListener("pointerdown", (e) => {
    orbitDrag = true;
    orbit.classList.add("drag");
    orbit.setPointerCapture(e.pointerId);
    setFromPointer(e);
  });
  orbit.addEventListener("pointermove", (e) => {
    if (orbitDrag) setFromPointer(e);
  });
  const endOrbitDrag = (): void => {
    orbitDrag = false;
    orbit.classList.remove("drag");
  };
  // The orbit figure is a slider (task 0009): arrow / Page / Home keys move the Earth.
  orbit.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const lam = eclLonAfterKey(e.key, st.eclLonDeg);
    if (lam === null) return;
    e.preventDefault();
    st.eclLonDeg = lam;
    st.raceMin = 0;
    render();
  });
  orbit.addEventListener("pointerup", endOrbitDrag);
  orbit.addEventListener("pointercancel", endOrbitDrag);
}
