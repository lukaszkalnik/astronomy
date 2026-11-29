/**
 * Labels of the surface view (task 0029): the compass points on the horizon
 * (localized abbreviations, azimuth from North clockwise) and the altitude
 * circles' degrees. HTML text laid over the canvas – crisp in every language
 * and font – placed each frame where the camera sees their direction
 * (pose.ts `projectDirection`). Hidden while the surface scene is faded out.
 */
import { RAD_PER_DEG, type Vec3 } from "../../lib/astro";
import { COMPASS_POINTS } from "./compass";
import type { Text } from "./i18n";
import { projectDirection } from "./pose";
import type { Drawn } from "./render/renderer";

/** Altitudes of the labelled circles (deg), labelled at these azimuths. */
const GRID_ALTITUDES_DEG = [30, 60];
const GRID_LABEL_AZIMUTHS_DEG = [0, 90, 180, 270];
/** Labels show once the surface scene is at least this opaque. */
const SHOW_FROM_FADE = 0.5;

interface Label {
  el: HTMLSpanElement;
  /** Direction in the local frame (east, north, up). */
  dir: Vec3;
}

function localDirection(azDeg: number, altDeg: number): Vec3 {
  const az = azDeg * RAD_PER_DEG;
  const alt = altDeg * RAD_PER_DEG;
  return [Math.cos(alt) * Math.sin(az), Math.cos(alt) * Math.cos(az), Math.sin(alt)];
}

export interface SkyLabels {
  update(drawn: Drawn): void;
}

export function createSkyLabels(container: HTMLElement, tx: Text): SkyLabels {
  const labels: Label[] = [];
  const add = (text: string, classes: string[], dir: Vec3): void => {
    const el = document.createElement("span");
    el.classList.add(...classes);
    el.textContent = text;
    container.append(el);
    labels.push({ el, dir });
  };
  for (const { key, azDeg, main } of COMPASS_POINTS) {
    const classes = ["sky-label", "compass"];
    if (main) classes.push("main");
    add(tx.t(key), classes, localDirection(azDeg, 0));
  }
  for (const altDeg of GRID_ALTITUDES_DEG) {
    for (const azDeg of GRID_LABEL_AZIMUTHS_DEG) {
      add(tx.fmt.deg(altDeg), ["sky-label", "grid"], localDirection(azDeg, altDeg));
    }
  }
  container.hidden = true;

  return {
    update(drawn) {
      const show = drawn.pose.skyFade >= SHOW_FROM_FADE;
      container.hidden = !show;
      if (!show) return;
      const pose = { forward: drawn.localForward, up: drawn.localUp, fovDeg: drawn.pose.fovDeg };
      for (const { el, dir } of labels) {
        const p = projectDirection(pose, dir, drawn.aspect);
        const inside = p !== null && p.x > -0.05 && p.x < 1.05 && p.y > -0.05 && p.y < 1.05;
        el.hidden = !inside;
        if (!inside) continue;
        el.style.left = `${(p.x * 100).toFixed(2)}%`;
        el.style.top = `${(p.y * 100).toFixed(2)}%`;
      }
    },
  };
}
