/** Event wiring: sliders, chips, play/pause, dragging the sphere and the Earth. */

import type { Elements } from "./elements";
import type { Text } from "./i18n";
import { eclLonAfterKey, eclLonFromOrbitPoint } from "./orbitGeometry";
import { facedPath, skyCameraDeg } from "./faceGeometry";
import { SUN_TILT_MAX_DEG, sunFrameWeight } from "./frameGeometry";
import { drawSky } from "./render/sky";
import { sceneOf } from "./scene";
import {
  CAM_EL_MAX_DEG,
  CAM_EL_MIN_DEG,
  DRAG_EL_PER_PX,
  dragCameraDeg,
  skyKeyDragPx,
  type SunsetState,
} from "./state";
import type { Theme } from "./theme";

/** The zoom slider runs 0…ZOOM_SLIDER_MAX (integer steps). */
export const ZOOM_SLIDER_MAX = 100;

/** Move the zoom slider to the state's zoom. */
export function showZoom(el: Elements, st: SunsetState): void {
  el.zoom.value = String(Math.round(st.zoom * ZOOM_SLIDER_MAX));
}

/** Is the face view on (turned there or turning there)? */
function faceOn(st: SunsetState): boolean {
  return st.faceTarget === null ? st.face > 0 : st.faceTarget > 0;
}

/** Press state of the "look at the sunset point" toggle (task 0032). */
export function showFace(el: Elements, st: SunsetState): void {
  const on = String(faceOn(st) && !el.faceSet.disabled);
  if (el.faceSet.getAttribute("aria-pressed") !== on) el.faceSet.setAttribute("aria-pressed", on);
}

/**
 * Without a sunset there is no point to face: the toggle is disabled (the
 * warning under the readout gives the reason) and the sky shows the user's
 * camera. The choice is kept, so sliding the latitude through polar day and
 * back returns to the face view.
 */
export function syncFaceAvailability(el: Elements, st: SunsetState): void {
  el.faceSet.disabled = facedPath(sceneOf(st)).g.state !== "ok";
  showFace(el, st);
}

/** Leave the face view where it is: its current camera becomes the user's camera. */
function bakeFace(st: SunsetState): void {
  if (st.face <= 0) return;
  const scene = sceneOf(st);
  const now = skyCameraDeg(st, scene);
  const user = skyCameraDeg({ ...st, face: 0 }, scene);
  st.camAzDeg += now.azDeg - user.azDeg;
  st.camElDeg = Math.max(
    CAM_EL_MIN_DEG,
    Math.min(CAM_EL_MAX_DEG, st.camElDeg + now.elDeg - user.elDeg),
  );
  st.face = 0;
  st.faceTarget = null;
}

function showPlaying(play: HTMLButtonElement, playing: boolean, tx: Text): void {
  play.textContent = tx.t(playing ? "pause" : "play");
  play.setAttribute("aria-pressed", String(playing));
}

/** `render` is called after every change of latitude or orbit position. */
export function wireControls(
  el: Elements,
  st: SunsetState,
  c: Theme,
  tx: Text,
  render: () => void,
): void {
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

  const redrawSky = (): void => drawSky(el.sky, st, sceneOf(st), c, tx);

  // Pause / continue the daily rotation in the sky figure (task 0033)
  const showSpinning = (): void => {
    el.spin.textContent = tx.t(st.spinning ? "spinPause" : "spinPlay");
    el.spin.setAttribute("aria-pressed", String(st.spinning));
  };
  showSpinning();
  el.spin.addEventListener("click", () => {
    st.spinning = !st.spinning;
    showSpinning();
  });

  // Frame of reference of the Earth view: Earth or Sun fixed (task 0033)
  const showFrame = (sun: boolean): void => {
    el.frameEarth.setAttribute("aria-pressed", String(!sun));
    el.frameSun.setAttribute("aria-pressed", String(sun));
  };
  const setFrame = (sun: boolean): void => {
    const target = sun ? 1 : 0;
    showFrame(sun);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      st.frame = target;
      st.frameTarget = null;
      redrawSky();
    } else {
      st.frameTarget = target; // the animation loop turns the view
    }
  };
  el.frameEarth.addEventListener("click", () => setFrame(false));
  el.frameSun.addEventListener("click", () => setFrame(true));

  showPlaying(el.play, st.playing, tx);
  el.play.addEventListener("click", () => {
    st.playing = !st.playing;
    showPlaying(el.play, st.playing, tx);
  });
  el.again.addEventListener("click", () => {
    st.raceMin = 0;
  });

  // Zoom between the Earth in space and the observer's sky (task 0031)
  el.zoom.addEventListener("input", () => {
    st.zoom = Number(el.zoom.value) / ZOOM_SLIDER_MAX;
    st.zoomTarget = null;
    redrawSky();
  });
  const flyTo = (target: number): void => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      st.zoom = target;
      st.zoomTarget = null;
      showZoom(el, st);
      redrawSky();
    } else {
      st.zoomTarget = target; // the animation loop flies there
    }
  };
  el.zoomEarth.addEventListener("click", () => flyTo(0));
  el.zoomSky.addEventListener("click", () => flyTo(1));

  // Look straight at the setting point and back (task 0032)
  el.faceSet.addEventListener("click", () => {
    const target = faceOn(st) ? 0 : 1;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      st.face = target;
      st.faceTarget = null;
      redrawSky();
    } else {
      st.faceTarget = target; // the animation loop turns the camera
    }
    showFace(el, st);
  });

  // Rotate the celestial sphere
  let drag: {
    x: number;
    y: number;
    azDeg: number;
    elDeg: number;
    tiltDeg: number;
    sunFrame: boolean;
  } | null = null;
  el.sky.addEventListener("pointerdown", (e) => {
    // Dragging leaves the face view from where it is now (task 0032).
    bakeFace(st);
    showFace(el, st);
    st.dragging = true;
    drag = {
      x: e.clientX,
      y: e.clientY,
      azDeg: st.camAzDeg,
      elDeg: st.camElDeg,
      tiltDeg: st.sunTiltDeg,
      // Mostly in the Sun frame: dragging tilts about the sunlight line (task 0034).
      sunFrame: sunFrameWeight(st.frame, st.zoom) >= 0.5,
    };
    el.sky.setPointerCapture(e.pointerId);
    redrawSky();
  });
  el.sky.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.y;
    if (drag.sunFrame) {
      st.sunTiltDeg = Math.max(
        -SUN_TILT_MAX_DEG,
        Math.min(SUN_TILT_MAX_DEG, drag.tiltDeg + dy * DRAG_EL_PER_PX),
      );
      drawSky(el.sky, st, sceneOf(st), c, tx);
      return;
    }
    const cam = dragCameraDeg(drag, e.clientX - drag.x, dy);
    st.camAzDeg = cam.azDeg;
    st.camElDeg = cam.elDeg;
    drawSky(el.sky, st, sceneOf(st), c, tx);
  });
  // Keyboard alternative to dragging (task 0009): arrow keys on the focused figure.
  el.sky.addEventListener("keydown", (e) => {
    const d = skyKeyDragPx(e.key, e.shiftKey);
    if (!d || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); // no page scroll
    bakeFace(st);
    showFace(el, st);
    if (sunFrameWeight(st.frame, st.zoom) >= 0.5) {
      st.sunTiltDeg = Math.max(
        -SUN_TILT_MAX_DEG,
        Math.min(SUN_TILT_MAX_DEG, st.sunTiltDeg + d.dy * DRAG_EL_PER_PX),
      );
    } else {
      const cam = dragCameraDeg({ azDeg: st.camAzDeg, elDeg: st.camElDeg }, d.dx, d.dy);
      st.camAzDeg = cam.azDeg;
      st.camElDeg = cam.elDeg;
    }
    redrawSky();
  });
  const endSkyDrag = (): void => {
    drag = null;
    st.dragging = false;
    redrawSky();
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
