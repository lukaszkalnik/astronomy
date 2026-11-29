/**
 * The 3D renderer of the page (task 0025): wraps three.js, so the rest of the
 * page only sees `render(state)` / `resize()`. All math (frames, camera
 * offset, pixel ratio) comes from pure modules; this file only builds GPU
 * objects from it.
 */
import {
  AmbientLight,
  Color,
  DirectionalLight,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { cameraOffsetWorld, renderPixelRatio, toRenderFrame } from "../frame";
import { spinAngleRad, type OrreryState } from "../state";
import { createTestSphere } from "./testSphere";
import type { SceneTheme } from "./theme";

export interface SceneRenderer {
  /** Draw the scene for this state. */
  render(st: OrreryState): void;
  /** Match the drawing buffer to the canvas's CSS size and the device pixel ratio. */
  resize(): void;
}

/** Vertical field of view of the camera (deg). */
const FOV_DEG = 40;

/**
 * Light from the left of the default view (render frame; the test scene has
 * no Sun yet). Task 0027 puts a point light at the Sun.
 */
const LIGHT_DIR: readonly [number, number, number] = [0.45, 0.35, 1];

/**
 * A renderer on `canvas`, or `null` when the browser cannot create a WebGL 2
 * context (WebGL switched off, no GPU, blocklisted driver). The context is
 * created here, not by three.js, so a missing context is a normal result
 * rather than an exception and a console error.
 */
export function createSceneRenderer(
  canvas: HTMLCanvasElement,
  theme: SceneTheme,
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
  const camera = new PerspectiveCamera(FOV_DEG, 1, 0.01, 100);

  scene.add(new AmbientLight(0xffffff, 0.18));
  const light = new DirectionalLight(0xffffff, 2.6);
  light.position.set(...LIGHT_DIR);
  scene.add(light);

  const sphere = createTestSphere(theme);
  scene.add(sphere.object);
  const target = new Vector3(0, 0, 0);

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
      sphere.setSpin(spinAngleRad(st.tMs));
      camera.position.set(...toRenderFrame(cameraOffsetWorld(st.camera))).add(target);
      camera.lookAt(target);
      renderer.render(scene, camera);
    },
  };
}
