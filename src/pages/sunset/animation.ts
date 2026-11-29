/**
 * Animation loop: moves the suns on the sphere and runs the sunset race.
 * Uses requestAnimationFrame, so it pauses by itself while the tab is hidden;
 * a long gap counts as at most one 50 ms step.
 */

import { showFace, showZoom } from "./controls";
import type { Elements } from "./elements";
import type { Text } from "./i18n";
import { drawHorizon } from "./render/horizon";
import { drawSky } from "./render/sky";
import { raceMaxMin, sceneOf } from "./scene";
import type { SunsetState } from "./state";
import type { Theme } from "./theme";
import { flyStep } from "./zoomGeometry";

/** Longest frame step in seconds (after a hidden tab or a stall). */
const MAX_STEP_S = 0.05;
/** Hour angle of the suns on the sphere, degrees per second of animation. */
const HOUR_ANGLE_DEG_PER_S = 22;
/** Race time in minutes per second of animation. */
const RACE_MIN_PER_S = 0.9;
/** Pause after the last sun has set before the race restarts, minutes. */
const RACE_RESTART_AFTER_MIN = 1.4;

export function startAnimation(el: Elements, st: SunsetState, c: Theme, tx: Text): void {
  let last = performance.now();
  const frame = (now: number): void => {
    const dt = Math.min((now - last) / 1000, MAX_STEP_S);
    last = now;
    const scene = sceneOf(st);
    let skyChanged = false;
    if (st.zoomTarget !== null) {
      st.zoom = flyStep(st.zoom, st.zoomTarget, dt);
      if (st.zoom === st.zoomTarget) st.zoomTarget = null;
      showZoom(el, st);
      skyChanged = true;
    }
    if (st.faceTarget !== null) {
      st.face = flyStep(st.face, st.faceTarget, dt);
      if (st.face === st.faceTarget) st.faceTarget = null;
      skyChanged = true;
    }
    if (st.frameTarget !== null) {
      st.frame = flyStep(st.frame, st.frameTarget, dt);
      if (st.frame === st.frameTarget) st.frameTarget = null;
      skyChanged = true;
    }
    if (st.spinning) {
      st.hourAngleDeg = (st.hourAngleDeg + dt * HOUR_ANGLE_DEG_PER_S) % 360;
      skyChanged = true;
    }
    if (st.playing) {
      st.raceMin += dt * RACE_MIN_PER_S;
      if (st.raceMin > raceMaxMin(scene) + RACE_RESTART_AFTER_MIN) st.raceMin = 0;
    }
    if (skyChanged) drawSky(el.sky, st, scene, c, tx);
    showFace(el, st);
    const maxMin = drawHorizon(el.horizon, st.raceMin, scene, c, tx);
    el.clock.textContent = tx.t("minutes", {
      value: tx.fmt.decimal(Math.min(st.raceMin, maxMin), 2),
    });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
