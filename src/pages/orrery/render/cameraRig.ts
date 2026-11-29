/**
 * The three.js camera and its mouse / touch input (task 0028). three.js
 * `OrbitControls` turns drags into turning and wheel / pinch into zooming
 * (with damping and limits); the page's own state (`OrbitCamera`, camera.ts)
 * stays the source of truth: each frame the rig places the camera from the
 * state when the page changed it (preset, keyboard, link), moves the target
 * as camera.ts says (Sun → Earth hand-over), lets the controls apply the
 * visitor's input, and reads the state back.
 */
import { PerspectiveCamera, Vector3 } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RAD_PER_DEG, type Vec3 } from "../../../lib/astro";
import {
  cameraFromOffsetWorld,
  cameraOffsetWorld,
  cameraTargetAu,
  camerasClose,
  FOV_DEG,
  MAX_DISTANCE_AU,
  MAX_ELEVATION_DEG,
  MIN_DISTANCE_AU,
} from "../camera";
import { fromRenderFrame, toRenderFrame } from "../frame";
import type { OrbitCamera } from "../state";

/** Near and far clipping planes (AU); the logarithmic depth buffer copes with the ratio. */
const NEAR_AU = 1e-6;
const FAR_AU = 50;
/**
 * Wheel: one notch (deltaY 100) zooms by 0.95^ZOOM_SPEED ≈ 14 %, so the
 * whole range (≈ 4.7 decades) takes about 70 notches; a pinch to twice the
 * finger distance zooms by 2^ZOOM_SPEED ≈ 8×.
 */
const ZOOM_SPEED = 3;
/** Inertia after a drag (fraction of the remaining turn applied per frame). */
const DAMPING_FACTOR = 0.1;

export interface CameraRigOptions {
  /** Inertia after a drag; off when the visitor prefers reduced motion. */
  damping: boolean;
  /** The visitor started a drag, pinch or wheel zoom on the canvas. */
  onInputStart(): void;
  /** The pointer moved over the canvas (a drag may have turned the view: draw again). */
  onInput(): void;
}

export interface CameraRig {
  readonly camera: PerspectiveCamera;
  setAspect(aspect: number): void;
  /**
   * Bring the three.js camera up to date for the Earth at `earthAu` and return
   * the camera state as drawn: `cam` itself when nothing moved, a new object
   * when the visitor's input or the controls' damping moved the view.
   */
  update(cam: OrbitCamera, earthAu: Vec3): OrbitCamera;
  /** Whether the view may still move (drag held, damping) or input waits to be drawn. */
  moving(): boolean;
}

const toRender = (v: Vec3): Vec3 => toRenderFrame(v);

export function createCameraRig(canvas: HTMLCanvasElement, opts: CameraRigOptions): CameraRig {
  const camera = new PerspectiveCamera(FOV_DEG, 1, NEAR_AU, FAR_AU);
  const controls = new OrbitControls(camera, canvas);
  // The target is ours (camera.ts): no panning it away with the right button or two fingers.
  controls.enablePan = false;
  controls.enableDamping = opts.damping;
  controls.dampingFactor = DAMPING_FACTOR;
  controls.zoomSpeed = ZOOM_SPEED;
  controls.minDistance = MIN_DISTANCE_AU;
  controls.maxDistance = MAX_DISTANCE_AU;
  // Polar angle from the render frame's up axis (= the ecliptic north pole).
  controls.minPolarAngle = (90 - MAX_ELEVATION_DEG) * RAD_PER_DEG;
  controls.maxPolarAngle = (90 + MAX_ELEVATION_DEG) * RAD_PER_DEG;

  let interacting = false;
  let moved = false;
  /** Input arrived since the last frame (it may have started and ended between two frames). */
  let pending = false;
  let last: OrbitCamera | null = null;
  const nextTarget = new Vector3();

  controls.addEventListener("start", () => {
    interacting = true;
    pending = true;
    opts.onInputStart();
  });
  controls.addEventListener("end", () => {
    interacting = false;
    opts.onInput();
  });
  // OrbitControls applies a drag inside its own pointermove handler; the page draws it next frame.
  canvas.addEventListener("pointermove", () => {
    if (!interacting) return;
    pending = true;
    opts.onInput();
  });

  /** Put the camera where `cam` says, dropping any inertia left from a drag. */
  const place = (cam: OrbitCamera, earthAu: Vec3): void => {
    const damping = controls.enableDamping;
    controls.enableDamping = false;
    controls.update(); // applies and clears what is left of the last drag
    controls.enableDamping = damping;
    controls.target.set(...toRender(cameraTargetAu(cam.distance, earthAu)));
    camera.position.set(...toRender(cameraOffsetWorld(cam))).add(controls.target);
  };

  return {
    camera,
    setAspect(aspect) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    update(cam, earthAu) {
      pending = false;
      if (cam !== last) {
        place(cam, earthAu);
      } else {
        // Follow the target (the Earth moves; the hand-over follows the distance), keeping the offset.
        const distance = camera.position.distanceTo(controls.target);
        nextTarget.set(...toRender(cameraTargetAu(distance, earthAu)));
        camera.position.add(nextTarget).sub(controls.target);
        controls.target.copy(nextTarget);
      }
      controls.update();
      const o = camera.position.clone().sub(controls.target);
      const drawn = cameraFromOffsetWorld(fromRenderFrame([o.x, o.y, o.z]));
      moved = !camerasClose(drawn, cam);
      last = moved ? drawn : cam;
      return last;
    },
    moving: () => interacting || moved || pending,
  };
}
