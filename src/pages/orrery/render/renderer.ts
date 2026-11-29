/**
 * The 3D renderer of the page (tasks 0025, 0027): wraps three.js, so the rest
 * of the page only sees `render(state)` / `resize()`. All math (layout,
 * scale, frames, camera offset, pixel ratio) comes from pure modules; this
 * file only builds and updates GPU objects from it.
 */
import {
  AmbientLight,
  Color,
  PerspectiveCamera,
  PointLight,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { MS_PER_DAY, type Vec3 } from "../../../lib/astro";
import {
  cameraOffsetWorld,
  fitDistanceAu,
  renderPixelRatio,
  rotationToRenderFrame,
  toRenderFrame,
} from "../frame";
import { SCHEMATIC_MOON_DISTANCE_FACTOR, scaleForCamera } from "../scale";
import { earthOrbitAu, moonOrbitAu, sceneLayout } from "../scene";
import type { OrreryState } from "../state";
import { createEarth, createMoon, createSun } from "./bodies";
import { createOrbitLine } from "./orbits";
import type { SceneTheme } from "./theme";

export interface SceneRenderer {
  /** Draw the scene for this state. */
  render(st: OrreryState): void;
  /** Match the drawing buffer to the canvas's CSS size and the device pixel ratio. */
  resize(): void;
}

/** Vertical field of view of the camera (deg). */
const FOV_DEG = 40;
/** Points per drawn orbit. */
const EARTH_ORBIT_POINTS = 360;
const MOON_ORBIT_POINTS = 240;
/**
 * Orbits are sampled again once simulated time has moved this far (or the
 * scale changed). Each sample covers one orbit from its start time on, so
 * between resamples the bodies stay on their lines; the orbits themselves
 * turn only slowly (the Moon's in 8.85 / 18.6 years), so a day / ten days are
 * plenty – and cheap at "30 days per second" on a slow phone.
 */
const EARTH_ORBIT_RESAMPLE_MS = 10 * MS_PER_DAY;
const MOON_ORBIT_RESAMPLE_MS = MS_PER_DAY;
/**
 * Sunlight: a point light at the Sun without fall-off (the Earth–Moon
 * distances in the scene are far too small for a visible difference), plus a
 * faint ambient light so the night sides are dark but not invisible.
 */
const SUN_LIGHT_INTENSITY = 3.2;
const AMBIENT_INTENSITY = 0.1;

/**
 * What the space view must keep in sight around the Sun (AU): the Earth's
 * aphelion plus the enlarged Moon orbit (apogee ≈ 0.0027 AU), with a margin.
 */
const SPACE_VIEW_RADIUS_AU = (1.017 + 0.0027 * SCHEMATIC_MOON_DISTANCE_FACTOR) * 1.04;

const toRender = (v: Vec3): Vec3 => toRenderFrame(v);

/**
 * A renderer on `canvas`, or `null` when the browser cannot create a WebGL 2
 * context (WebGL switched off, no GPU, blocklisted driver). The context is
 * created here, not by three.js, so a missing context is a normal result
 * rather than an exception and a console error. `onReady` runs once the
 * Earth's map has loaded (the page draws again then).
 */
export function createSceneRenderer(
  canvas: HTMLCanvasElement,
  theme: SceneTheme,
  earthTextureUrl: string,
  onReady: () => void,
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
  const scene = new Scene();
  scene.background = new Color(theme.background);
  const camera = new PerspectiveCamera(FOV_DEG, 1, 1e-6, 50);

  scene.add(new AmbientLight(0xffffff, AMBIENT_INTENSITY));
  scene.add(new PointLight(0xffffff, SUN_LIGHT_INTENSITY, 0, 0));

  const sun = createSun(theme);
  const earth = createEarth(theme, earthTextureUrl, onReady);
  const moon = createMoon(theme);
  const earthOrbit = createOrbitLine(theme.earthOrbit, false);
  const moonOrbit = createOrbitLine(theme.moonOrbit, true);
  scene.add(sun.object, earth.object, moon.object, earthOrbit.object, moonOrbit.object);

  const target = new Vector3(0, 0, 0);
  let earthOrbitAt: number | null = null;
  let moonOrbitAt: number | null = null;
  let lastScaleS: number | null = null;

  const resize = (): void => {
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(renderPixelRatio(window.devicePixelRatio));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  return {
    resize,
    render(st) {
      const sc = scaleForCamera(st.camera);
      const layout = sceneLayout(st.tMs, sc);
      sun.setRadius(sc.sunRadiusAu);
      earth.setRadius(sc.earthRadiusAu);
      moon.setRadius(sc.moonRadiusAu);
      earth.object.position.set(...toRender(layout.earthAu));
      earth.setRotation(rotationToRenderFrame(layout.earthToEcliptic));
      moon.object.position.set(...toRender(layout.moonAu));
      moonOrbit.object.position.copy(earth.object.position);

      const rescaled = sc.s !== lastScaleS;
      lastScaleS = sc.s;
      if (
        rescaled ||
        earthOrbitAt === null ||
        Math.abs(st.tMs - earthOrbitAt) > EARTH_ORBIT_RESAMPLE_MS
      ) {
        earthOrbit.setPoints(earthOrbitAu(st.tMs, EARTH_ORBIT_POINTS).map(toRender));
        earthOrbitAt = st.tMs;
      }
      if (
        rescaled ||
        moonOrbitAt === null ||
        Math.abs(st.tMs - moonOrbitAt) > MOON_ORBIT_RESAMPLE_MS
      ) {
        moonOrbit.setPoints(moonOrbitAu(st.tMs, MOON_ORBIT_POINTS, sc).map(toRender));
        moonOrbitAt = st.tMs;
      }

      // Until the camera can be moved (task 0028), narrow views back off so
      // the whole orbit stays in sight.
      const fit = fitDistanceAu(
        SPACE_VIEW_RADIUS_AU,
        camera.aspect,
        FOV_DEG,
        st.camera.elevationDeg,
      );
      const cam = { ...st.camera, distance: Math.max(st.camera.distance, fit) };
      camera.position.set(...toRender(cameraOffsetWorld(cam))).add(target);
      camera.lookAt(target);
      renderer.render(scene, camera);
    },
  };
}
