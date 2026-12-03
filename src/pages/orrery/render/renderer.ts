/**
 * The 3D renderer of the page (tasks 0025, 0027–0029): wraps three.js, so the rest
 * of the page only sees `render(state)` / `resize()`. All math (layout,
 * scale, frames, camera pose, sky, pixel ratio) comes from pure modules; this
 * file only builds and updates GPU objects from it. The space scene is drawn
 * first; on the way down to the observer the surface scene (sky.ts) is drawn
 * over it and, once landed, alone.
 */
import { AmbientLight, Color, PointLight, Scene, WebGLRenderer } from "three";
import { earthHeliocentricAu, observerFrame, RAD_PER_DEG, type Vec3 } from "../../../lib/astro";
import { renderPixelRatio, rotationToRenderFrame, toRenderFrame } from "../frame";
import { orbitFade, orbitInFront } from "../orbitLine";
import type { CameraPose } from "../pose";
import { scaleForCamera } from "../scale";
import {
  EARTH_ORBIT_PERIOD_MS,
  earthOrbitAu,
  MOON_ORBIT_PERIOD_MS,
  moonOrbitAu,
  orbitStartMs,
  sceneLayout,
} from "../scene";
import { pxPerRadAtCentre } from "../projection";
import { landingLook, skyAt, skyBodyScale, skyLight, starVisibility, toLocal } from "../sky";
import type { OrreryState } from "../state";
import type { ViewState } from "../view";
import { createEarth, createMoon, createSun } from "./bodies";
import { createCameraRig, type CameraRigOptions } from "./cameraRig";
import { createFadingLine, createOrbitLine } from "./orbits";
import { createSkyLayer } from "./sky";
import type { SceneTheme } from "./theme";

/** The view as drawn, and its orientation in the observer's local frame (for the horizon labels). */
export interface Drawn {
  view: ViewState;
  pose: CameraPose;
  /** `pose.forward` / `pose.up` in the local frame (east, north, up). */
  localForward: Vec3;
  localUp: Vec3;
  aspect: number;
  /** Size factor of the Sun and the Moon in the surface scene (sky.ts `skyBodyScale`; 1 = true size). */
  bodyScale: number;
}

export interface SceneRenderer {
  /**
   * Draw the scene for this state and return the view as drawn: the
   * state's own view object, or a new one when the visitor's drag, pinch
   * or wheel (or the inertia after a drag) moved it (tasks 0028, 0029).
   */
  render(st: OrreryState): Drawn;
  /** Whether the view may still move without further input (drag held, inertia). */
  cameraMoving(): boolean;
  /** Match the drawing buffer to the canvas's CSS size and the device pixel ratio. */
  resize(): void;
}

/** Points per drawn orbit. */
const EARTH_ORBIT_POINTS = 360;
const MOON_ORBIT_POINTS = 240;
/**
 * Sunlight: a point light at the Sun without fall-off (the Earth–Moon
 * distances in the scene are far too small for a visible difference), plus a
 * faint ambient light so the night sides are dark but not invisible.
 */
const SUN_LIGHT_INTENSITY = 3.2;
const AMBIENT_INTENSITY = 0.1;

const toRender = (v: Vec3): Vec3 => toRenderFrame(v);

/**
 * A renderer on `canvas`, or `null` when the browser cannot create a WebGL 2
 * context (WebGL switched off, no GPU, blocklisted driver). The context is
 * created here, not by three.js, so a missing context is a normal result
 * rather than an exception and a console error. `onReady` runs once the
 * Earth's map has loaded (the page draws again then); `input` configures the
 * mouse / touch camera (cameraRig.ts).
 */
export function createSceneRenderer(
  canvas: HTMLCanvasElement,
  theme: SceneTheme,
  earthTextureUrl: string,
  onReady: () => void,
  input: CameraRigOptions,
): SceneRenderer | null {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: false });
  if (!context) return null;
  const renderer = new WebGLRenderer({
    canvas,
    context,
    antialias: true,
    // The epic spans ~10⁸ km (outside the Earth's orbit) to metres (the
    // observer's eye); a logarithmic depth buffer avoids z-fighting (task 0025).
    logarithmicDepthBuffer: true,
  });
  // Cleared by hand: the surface scene is drawn over the space scene in one frame.
  renderer.autoClear = false;
  renderer.setClearColor(new Color(theme.background));
  const scene = new Scene();
  const rig = createCameraRig(canvas, input);
  const skyLayer = createSkyLayer(theme);

  scene.add(new AmbientLight(0xffffff, AMBIENT_INTENSITY));
  scene.add(new PointLight(0xffffff, SUN_LIGHT_INTENSITY, 0, 0));

  const sun = createSun(theme);
  const earth = createEarth(
    theme,
    earthTextureUrl,
    onReady,
    renderer.capabilities.getMaxAnisotropy(),
  );
  const moon = createMoon(theme);
  const earthOrbit = createFadingLine(theme.earthOrbit);
  const moonOrbit = createOrbitLine(theme.moonOrbit, true);
  scene.add(sun.object, earth.object, moon.object, earthOrbit.object, moonOrbit.object);

  let earthOrbitAt: number | null = null;
  let earthOrbitPts: Vec3[] = [];
  let earthOrbitDrawn = "";
  let moonOrbitAt: number | null = null;
  let lastScaleS: number | null = null;

  const resize = (): void => {
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(renderPixelRatio(window.devicePixelRatio));
    renderer.setSize(w, h, false);
    rig.setAspect(w / h);
  };
  resize();

  return {
    resize,
    cameraMoving: () => rig.moving(),
    render(st) {
      // Camera first: the scale blend follows the distance as drawn.
      const earthAu = earthHeliocentricAu(st.tMs);
      const { latDeg, lonDeg } = st.location;
      const frame = observerFrame(st.tMs, latDeg, lonDeg);
      const sky = skyAt(st.tMs, frame);
      const { view, pose } = rig.update(st.view, {
        earthAu,
        frame,
        landing: landingLook(sky, latDeg, rig.camera.aspect),
      });
      const aspect = rig.camera.aspect;
      const pxPerDeg = pxPerRadAtCentre(pose, Math.max(1, canvas.clientHeight)) * RAD_PER_DEG;
      const drawn: Drawn = {
        view,
        pose,
        localForward: toLocal(frame, pose.forward),
        localUp: toLocal(frame, pose.up),
        aspect,
        bodyScale: skyBodyScale(pxPerDeg, st.enlargeSky),
      };
      renderer.clear();
      if (pose.skyFade < 1) drawSpace(st, view, pose);
      if (pose.skyFade > 0) {
        skyLayer.render(renderer, {
          forward: drawn.localForward,
          up: drawn.localUp,
          fovDeg: pose.fovDeg,
          stereo: pose.stereo,
          aspect,
          sky,
          light: skyLight(sky.sun.altDeg),
          fade: pose.skyFade,
          bodyScale: drawn.bodyScale,
          horizonDipDeg: pose.horizonDipDeg,
          starVisibility: starVisibility(sky.sun.altDeg),
        });
      }
      return drawn;
    },
  };

  /** The space scene: Sun, Earth, Moon and orbits at the scale for the view. */
  function drawSpace(st: OrreryState, view: ViewState, pose: CameraPose): void {
    const cam = view.orbit;
    const sc = scaleForCamera(cam);
    const layout = sceneLayout(st.tMs, sc);
    sun.setRadius(sc.sunRadiusAu);
    earth.setRadius(sc.earthRadiusAu);
    moon.setRadius(sc.moonRadiusAu);
    earth.object.position.set(...toRender(layout.earthAu));
    earth.setRotation(rotationToRenderFrame(layout.earthToEcliptic));
    earth.setObserver(st.location.latDeg, st.location.lonDeg, view.descent === 0);
    earth.setFine(view.descent > 0);
    // On the way down the orbits would cross the sky as lines: shown only in orbit.
    earthOrbit.object.visible = view.descent === 0;
    moonOrbit.object.visible = view.descent === 0;
    moon.object.position.set(...toRender(layout.moonAu));
    moonOrbit.object.position.copy(earth.object.position);

    const rescaled = sc.s !== lastScaleS;
    lastScaleS = sc.s;
    // Each orbit is sampled once per period (scene.ts `orbitStartMs`), so its points – and the
    // Moon's dashes – stay put while time runs (task 0039); again when the scale changes.
    const earthStart = orbitStartMs(st.tMs, EARTH_ORBIT_PERIOD_MS);
    if (earthOrbitAt !== earthStart) {
      earthOrbitPts = earthOrbitAu(st.tMs, EARTH_ORBIT_POINTS);
      earthOrbitAt = earthStart;
      earthOrbitDrawn = "";
    }
    // Cut behind the camera and faded with distance (task 0046): again whenever the camera moves.
    const drawnKey = [...pose.positionAu, ...pose.forward, view.orbit.distance].join();
    if (earthOrbitDrawn !== drawnKey) {
      const parts = orbitInFront(
        earthOrbitPts,
        pose.positionAu,
        pose.forward,
        orbitFade(view.orbit.distance),
      );
      earthOrbit.setParts(parts.map((part) => part.map((q) => ({ ...q, p: toRender(q.p) }))));
      earthOrbitDrawn = drawnKey;
    }
    const moonStart = orbitStartMs(st.tMs, MOON_ORBIT_PERIOD_MS);
    if (rescaled || moonOrbitAt !== moonStart) {
      moonOrbit.setPoints(moonOrbitAu(st.tMs, MOON_ORBIT_POINTS, sc).map(toRender));
      moonOrbitAt = moonStart;
    }

    renderer.render(scene, rig.camera);
  }
}
