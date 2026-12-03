/**
 * Labels of the 3D figure (tasks 0029, 0030): HTML text laid over the canvas,
 * crisp in every language and font. In space: Sun, Earth, Moon, the Earth's
 * axis, both orbits, the day–night boundary and the observer's place; on the
 * ground: Sun, Moon, the planets once they show (task 0037), compass points
 * and the altitude circles' degrees.
 * Spots come from labelSpots.ts, the choice between them from
 * labelPlacement.ts: labels never overlap each other, a body or the controls
 * on the figure (preset chips, scale badge); a label without room is hidden.
 * The container's `data-mode` says which set shows ("space", "surface" or
 * "none" on the way down).
 */
import {
  earthHeliocentricAu,
  MS_PER_DAY,
  PLANETS,
  type Vec3,
  add,
  observerFrame,
} from "../../lib/astro";
import { PLANET_TEXT } from "./planetText";
import type { Rect } from "../../lib/labelLayout";
import { COMPASS_POINTS } from "./compass";
import type { Text } from "./i18n";
import { placeLabels, type Size } from "./labelPlacement";
import {
  compassLabelKey,
  GRID_ALTITUDES_DEG,
  GRID_LABEL_AZIMUTHS_DEG,
  gridLabelKey,
  planetLabelKey,
  spaceLabelSpots,
  surfaceLabelSpots,
  type SpaceLabelKey,
  type Spots,
} from "./labelSpots";
import type { Drawn } from "./render/renderer";
import { scaleForCamera, type SceneScale } from "./scale";
import {
  EARTH_ORBIT_PERIOD_MS,
  earthOrbitAu,
  MOON_ORBIT_PERIOD_MS,
  moonOrbitAu,
  orbitStartMs,
  sceneLayout,
} from "./scene";
import { orbitFade } from "./orbitLine";
import { skyAt, starVisibility } from "./sky";
import type { OrreryState } from "./state";

/** Labels show once the surface scene is at least this opaque. */
const SURFACE_FROM_FADE = 0.5;
/** Orbit points used to keep labels off the lines (fewer than drawn; resampled like the renderer). */
const EARTH_ORBIT_POINTS = 96;
const MOON_ORBIT_POINTS = 72;
/**
 * The arc of the Earth's orbit around the Earth used in close-ups (task 0039):
 * it reaches `NEAR_ARC_CAMERA_DISTANCES` camera distances (at most
 * `NEAR_ARC_MAX_DAYS`) to either side, in `NEAR_ARC_STEPS` steps – dense
 * enough to keep labels off the line and to place its label.
 */
const NEAR_ARC_CAMERA_DISTANCES = 3;
const NEAR_ARC_MAX_DAYS = 15;
const NEAR_ARC_STEPS = 120;
/** The Earth's mean speed along its orbit, AU per day (2π AU per sidereal year). */
const EARTH_AU_PER_DAY = (2 * Math.PI) / 365.256;

/** The Earth's orbit around `tMs` for a camera `cameraAu` from the Earth (world frame, AU). */
function earthOrbitNear(tMs: number, cameraAu: number): Vec3[] {
  const halfDays = Math.min(
    NEAR_ARC_MAX_DAYS,
    (NEAR_ARC_CAMERA_DISTANCES * cameraAu) / EARTH_AU_PER_DAY,
  );
  return Array.from({ length: NEAR_ARC_STEPS + 1 }, (_, k) =>
    earthHeliocentricAu(tMs + ((2 * k) / NEAR_ARC_STEPS - 1) * halfDays * MS_PER_DAY),
  );
}

/** A change of the scale blend (scale.ts `s`) bigger than this between two frames resets the kept label spots. */
const KEEP_SCALE_STEP = 0.02;
/** Labels keep this far from the figure's edge, px. */
const EDGE_PX = 4;

const SPACE_TEXT = {
  sun: "labelSun",
  earth: "labelEarth",
  moon: "labelMoon",
  axis: "labelAxis",
  earthOrbit: "labelEarthOrbit",
  moonOrbit: "labelMoonOrbit",
  terminator: "labelTerminator",
  observer: "labelObserver",
} as const satisfies Record<SpaceLabelKey, string>;

export interface FigureLabels {
  update(drawn: Drawn, st: OrreryState): void;
  /** Measure the labels again (after a resize or once the fonts have loaded). */
  remeasure(): void;
}

/**
 * Labels in `container` (over `canvas`), kept clear of `avoid` (elements on the
 * figure: preset chips, badge).
 */
export function createFigureLabels(
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  avoid: () => Iterable<Element>,
  tx: Text,
): FigureLabels {
  const els = new Map<string, HTMLSpanElement>();
  const sizes = new Map<string, Size>();
  const add_ = (key: string, text: string, classes: string[]): void => {
    const el = document.createElement("span");
    el.classList.add("fig-label", ...classes);
    el.textContent = text;
    el.dataset.label = key;
    container.append(el);
    els.set(key, el);
  };
  for (const key of Object.keys(SPACE_TEXT) as SpaceLabelKey[]) {
    add_(key, tx.t(SPACE_TEXT[key]), ["space"]);
  }
  add_("skySun", tx.t("labelSun"), ["surface", "body"]);
  add_("skyMoon", tx.t("labelMoon"), ["surface", "body"]);
  for (const planet of PLANETS) {
    add_(planetLabelKey(planet), tx.t(PLANET_TEXT[planet]), ["surface", "planet"]);
  }
  for (const { key, main } of COMPASS_POINTS) {
    add_(compassLabelKey(key), tx.t(key), ["surface", "compass", ...(main ? ["main"] : [])]);
  }
  for (const altDeg of GRID_ALTITUDES_DEG) {
    for (const azDeg of GRID_LABEL_AZIMUTHS_DEG) {
      add_(gridLabelKey(altDeg, azDeg), tx.fmt.deg(altDeg), ["surface", "grid"]);
    }
  }
  for (const el of els.values()) el.classList.add("off");
  container.dataset.mode = "none";

  const size = (key: string): Size => {
    let s = sizes.get(key);
    if (!s || s.w === 0) {
      const el = els.get(key);
      s = el ? { w: el.offsetWidth, h: el.offsetHeight } : { w: 0, h: 0 };
      sizes.set(key, s);
    }
    return s;
  };

  // Orbit samples (relative to the Earth for the Moon), as in the renderer.
  let earthOrbit: { start: number; pts: Vec3[] } | null = null;
  let moonOrbit: { start: number; s: number; pts: Vec3[] } | null = null;
  const orbits = (tMs: number, sc: SceneScale, earthAu: Vec3): [Vec3[], Vec3[]] => {
    const earthStart = orbitStartMs(tMs, EARTH_ORBIT_PERIOD_MS);
    if (earthOrbit?.start !== earthStart) {
      earthOrbit = { start: earthStart, pts: earthOrbitAu(tMs, EARTH_ORBIT_POINTS) };
    }
    const moonStart = orbitStartMs(tMs, MOON_ORBIT_PERIOD_MS);
    if (moonOrbit?.start !== moonStart || moonOrbit.s !== sc.s) {
      moonOrbit = { start: moonStart, s: sc.s, pts: moonOrbitAu(tMs, MOON_ORBIT_POINTS, sc) };
    }
    return [earthOrbit.pts, moonOrbit.pts.map((p) => add(earthAu, p))];
  };

  /** Boxes of the elements on the figure, relative to the canvas. */
  const avoidRects = (): Rect[] => {
    const origin = canvas.getBoundingClientRect();
    const out: Rect[] = [];
    for (const el of avoid()) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      out.push({ x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height });
    }
    return out;
  };

  /** The spot each label had in the last frame (labelPlacement.ts), kept while still good. */
  const kept = new Map<string, string>();
  let keptMode = "none";
  let keptScale = 0;

  /** What each label shows now, so an unchanged label is not touched (labels move every frame while time runs). */
  const shown = new Map<string, string>();
  const show = (mode: string, chosen: Map<string, Rect | null>): void => {
    container.dataset.mode = mode;
    for (const [key, el] of els) {
      const r = chosen.get(key);
      // Moved by a transform (task 0036): no layout of the page per frame, only compositing.
      const want = r ? `translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px)` : "off";
      if (shown.get(key) === want) continue;
      shown.set(key, want);
      el.classList.toggle("off", !r);
      if (r) el.style.transform = want;
    }
  };

  return {
    remeasure() {
      sizes.clear();
    },
    update(drawn, st) {
      const vp = { w: canvas.clientWidth, h: canvas.clientHeight };
      const bounds = { x: EDGE_PX, y: EDGE_PX, w: vp.w - 2 * EDGE_PX, h: vp.h - 2 * EDGE_PX };
      const { pose, view } = drawn;
      const mode =
        pose.skyFade >= SURFACE_FROM_FADE ? "surface" : view.descent === 0 ? "space" : "none";
      // Shown first, so the labels of this mode can be measured.
      container.dataset.mode = mode;
      if (mode === "none") {
        show(mode, new Map());
        return;
      }
      let spots: Spots<string>;
      const { latDeg, lonDeg } = st.location;
      if (mode === "surface") {
        const sky = skyAt(st.tMs, observerFrame(st.tMs, latDeg, lonDeg));
        spots = surfaceLabelSpots({
          pose: {
            forward: drawn.localForward,
            up: drawn.localUp,
            fovDeg: pose.fovDeg,
            stereo: pose.stereo,
          },
          vp,
          sky,
          starVisibility: starVisibility(sky.sun.altDeg),
          bodyScale: drawn.bodyScale,
          horizonDipDeg: pose.horizonDipDeg,
          size,
        });
      } else {
        const sc = scaleForCamera(view.orbit);
        const layout = sceneLayout(st.tMs, sc);
        const [earthPts, moonPts] = orbits(st.tMs, sc, layout.earthAu);
        spots = spaceLabelSpots({
          pose,
          vp,
          sc,
          layout,
          observerUp: observerFrame(st.tMs, latDeg, lonDeg).up,
          earthOrbitAu: earthPts,
          moonOrbitAu: moonPts,
          earthOrbitNearAu: earthOrbitNear(st.tMs, view.orbit.distance),
          earthOrbitFadeFromAu: orbitFade(view.orbit.distance).fromAu,
          size,
        });
      }
      const obstacles = [...avoidRects().map((rect) => ({ rect })), ...spots.obstacles];
      // Spots are kept through smooth motion only: a new mode or a jump in scale (preset, zoom) starts afresh.
      const scaleNow = scaleForCamera(view.orbit).s;
      if (keptMode !== mode || Math.abs(scaleNow - keptScale) > KEEP_SCALE_STEP) kept.clear();
      keptMode = mode;
      keptScale = scaleNow;
      show(mode, placeLabels(spots.requests, obstacles, spots.lines, bounds, kept));
    },
  };
}
