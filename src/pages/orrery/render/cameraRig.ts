/**
 * The three.js camera and its mouse / touch input (tasks 0028, 0029).
 * three.js `OrbitControls` turns drags into turning the orbit camera (with
 * damping and limits). Zoom is the page's own: wheel and pinch move along
 * the one zoom path of view.ts (orbit distance → descent → field of view),
 * and on the way down and on the surface a drag turns the observer's look.
 * The page's own state (`ViewState`) stays the source of truth: each frame
 * the rig places the camera from the state when the page changed it
 * (preset, keyboard, link), lets the controls and the pending input change
 * it, and returns the view as drawn with its pose (pose.ts).
 */
import { PerspectiveCamera, Vector3 } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { DEG_PER_RAD, RAD_PER_DEG, type ObserverFrame, type Vec3 } from "../../../lib/astro";
import {
  cameraFromOffsetWorld,
  cameraTargetAu,
  FOV_DEG,
  keepOutOfSun,
  MAX_DISTANCE_AU,
  MAX_ELEVATION_DEG,
  MIN_DISTANCE_AU,
} from "../camera";
import { fromRenderFrame, toRenderFrame } from "../frame";
import { viewPose, type CameraPose } from "../pose";
import { pxPerRadAtCentre } from "../projection";
import {
  lookAfterDrag,
  TAKE_OFF_PULL_E,
  viewsClose,
  zoomWithDetent,
  type SurfaceLook,
  type ViewState,
} from "../view";

/** Near and far clipping planes (AU); the logarithmic depth buffer copes with the ratio. */
const NEAR_AU = 1e-6;
const FAR_AU = 50;
/** Nearest the near plane comes during the descent (AU, ≈ 150 m). */
const MIN_NEAR_AU = 1e-9;
/**
 * Wheel: one notch (deltaY 100) zooms by 0.95^ZOOM_SPEED ≈ 14 % (as three.js
 * OrbitControls did in task 0028); a pinch to twice the finger distance zooms
 * by 2^ZOOM_SPEED ≈ 8×.
 */
const ZOOM_SPEED = 3;
/** Wheel deltas in lines / pages are scaled to pixels like OrbitControls does. */
const LINE_PX = 16;
const PAGE_PX = 100;
/** Inertia after a drag (fraction of the remaining turn applied per frame). */
const DAMPING_FACTOR = 0.1;
/**
 * The pull against the ground (view.ts `zoomWithDetent`, task 0039) springs
 * back once no zoom came for this long (ms), losing this fraction per frame.
 */
const PULL_HOLD_MS = 250;
const PULL_SPRING_BACK = 0.2;
/** While pulling, the view widens by up to this fraction – the visitor feels the ground hold. */
const PULL_WIDEN = 0.12;
/**
 * The space scene's camera is a perspective one; its field of view is kept
 * below this (deg). Only the surface scene is drawn when the pose asks for
 * more (pose.ts: wider views come with the stereographic projection).
 */
const MAX_PERSPECTIVE_FOV_DEG = 160;

export interface CameraRigOptions {
  /** Inertia after a drag; off when the visitor prefers reduced motion. */
  damping: boolean;
  /** The visitor started a drag, pinch or wheel zoom on the canvas. */
  onInputStart(): void;
  /** The pointer moved over the canvas (a drag may have turned the view: draw again). */
  onInput(): void;
}

/** What the rig needs to know about the moment being drawn. */
export interface RigContext {
  earthAu: Vec3;
  /** The observer's frame at that moment. */
  frame: ObserverFrame;
  /** The look on landing, if a zoom starts the descent (sky.ts `landingLook`). */
  landing: SurfaceLook;
}

export interface CameraRig {
  readonly camera: PerspectiveCamera;
  setAspect(aspect: number): void;
  /**
   * Bring the three.js camera up to date and return the view as drawn: `view`
   * itself when nothing moved, a new object when the visitor's input or the
   * controls' damping moved it, with its pose.
   */
  update(view: ViewState, ctx: RigContext): { view: ViewState; pose: CameraPose };
  /** Whether the view may still move (drag held, damping) or input waits to be drawn. */
  moving(): boolean;
}

const toRender = (v: Vec3): Vec3 => toRenderFrame(v);

export function createCameraRig(canvas: HTMLCanvasElement, opts: CameraRigOptions): CameraRig {
  const camera = new PerspectiveCamera(FOV_DEG, 1, NEAR_AU, FAR_AU);
  const controls = new OrbitControls(camera, canvas);
  // The target is ours (camera.ts), and so is the zoom (view.ts): the controls only turn.
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.enableDamping = opts.damping;
  controls.dampingFactor = DAMPING_FACTOR;
  controls.minDistance = MIN_DISTANCE_AU;
  controls.maxDistance = MAX_DISTANCE_AU;
  // Polar angle from the render frame's up axis (= the ecliptic north pole).
  controls.minPolarAngle = (90 - MAX_ELEVATION_DEG) * RAD_PER_DEG;
  controls.maxPolarAngle = (90 + MAX_ELEVATION_DEG) * RAD_PER_DEG;

  let interacting = false;
  let moved = false;
  /** Input arrived since the last frame (it may have started and ended between two frames). */
  let pending = false;
  let last: ViewState | null = null;
  /** Zoom factor and look drag (px) collected since the last frame. */
  let zoomFactor = 1;
  let dragX = 0;
  let dragY = 0;
  /** Whether a drag turns the look (on the way down / on the surface) rather than the orbit. */
  let looking = false;
  /** Zoom out against the ground so far (e-folds), and when zoom input last came (ms). */
  let pull = 0;
  let zoomedAt = 0;

  const inputStart = (): void => {
    pending = true;
    opts.onInputStart();
  };
  const input = (): void => {
    pending = true;
    opts.onInput();
  };

  controls.addEventListener("start", () => {
    interacting = true;
    inputStart();
  });
  controls.addEventListener("end", () => {
    interacting = false;
    opts.onInput();
  });

  // Wheel and trackpad pinch (ctrl + wheel): zoom along the whole path.
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const px = e.deltaY * (e.deltaMode === 1 ? LINE_PX : e.deltaMode === 2 ? PAGE_PX : 1);
      const f = 0.95 ** (ZOOM_SPEED * Math.abs(px) * 0.01);
      zoomFactor *= px < 0 ? f : 1 / f;
      zoomedAt = performance.now();
      inputStart();
    },
    { passive: false },
  );

  // Pointers: two fingers pinch (zoom); one pointer drags the look while `looking`.
  const pointers = new Map<number, { x: number; y: number }>();
  const spread = (): number => {
    const [a, b] = [...pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  canvas.addEventListener("pointerdown", (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size >= 2) controls.enableRotate = false;
    if (looking || pointers.size >= 2) {
      canvas.setPointerCapture(e.pointerId);
      interacting = true;
      inputStart();
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) {
      if (interacting) input();
      return;
    }
    const before = spread();
    if (pointers.size === 1 && looking) {
      dragX += e.clientX - p.x;
      dragY += e.clientY - p.y;
    }
    p.x = e.clientX;
    p.y = e.clientY;
    const after = spread();
    if (pointers.size >= 2 && before > 0 && after > 0) {
      zoomFactor *= (before / after) ** ZOOM_SPEED;
      zoomedAt = performance.now();
    }
    if (interacting) input();
  });
  const release = (e: PointerEvent): void => {
    if (!pointers.delete(e.pointerId)) return;
    if (pointers.size < 2) controls.enableRotate = true;
    if (pointers.size === 0 && looking) {
      interacting = false;
      opts.onInput();
    }
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  /** The orbit camera as the controls left it. */
  const readOrbit = (): ViewState["orbit"] => {
    const o = camera.position.clone().sub(controls.target);
    return cameraFromOffsetWorld(fromRenderFrame([o.x, o.y, o.z]));
  };

  const lookAt = new Vector3();
  /** Copy a pose into the three.js camera (and the controls' target in orbit). */
  const apply = (v: ViewState, pose: CameraPose, earthAu: Vec3): void => {
    camera.position.set(...toRender(pose.positionAu));
    if (v.descent > 0) {
      camera.up.set(...toRender(pose.up));
      camera.lookAt(lookAt.set(...toRender(pose.forward)).add(camera.position));
    } else {
      // As OrbitControls does it: up is the render frame's y (ecliptic north).
      camera.up.set(0, 1, 0);
      controls.target.set(...toRender(cameraTargetAu(v.orbit.distance, earthAu)));
      camera.lookAt(controls.target);
    }
    const near =
      v.descent > 0 ? Math.min(NEAR_AU, Math.max(MIN_NEAR_AU, pose.altitudeAu / 2)) : NEAR_AU;
    const fov = Math.min(pose.fovDeg, MAX_PERSPECTIVE_FOV_DEG);
    if (camera.fov !== fov || camera.near !== near) {
      camera.fov = fov;
      camera.near = near;
      camera.updateProjectionMatrix();
    }
  };

  return {
    camera,
    setAspect(aspect) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    update(view, ctx) {
      pending = false;
      let v = view;
      if (v !== last) {
        // The page moved the camera: drop any inertia left from a drag, then place it.
        const damping = controls.enableDamping;
        controls.enableDamping = false;
        controls.update();
        controls.enableDamping = damping;
        apply(v, viewPose(v, ctx.earthAu, ctx.frame, camera.aspect), ctx.earthAu);
      }
      if (v.descent === 0) {
        controls.enabled = true;
        controls.update();
        v = { ...v, orbit: readOrbit() };
      }
      if (zoomFactor !== 1) {
        ({ view: v, pull } = zoomWithDetent(v, zoomFactor, ctx.landing, pull));
        zoomFactor = 1;
      } else if (pull > 0 && performance.now() - zoomedAt > PULL_HOLD_MS && pointers.size < 2) {
        // Let go short of taking off: the ground pulls the view back.
        pull = pull < 0.01 ? 0 : pull * (1 - PULL_SPRING_BACK);
      }
      if (v.descent < 1) pull = 0;
      if ((dragX !== 0 || dragY !== 0) && v.descent > 0) {
        const h = Math.max(1, canvas.clientHeight);
        const pxPerRad = pxPerRadAtCentre(viewPose(v, ctx.earthAu, ctx.frame, camera.aspect), h);
        v = { ...v, look: lookAfterDrag(v.look, dragX, dragY, DEG_PER_RAD / pxPerRad) };
      }
      dragX = 0;
      dragY = 0;
      // Never inside the (enlarged) Sun: zooming out or time moving the Earth stops in front of it.
      if (v.descent === 0) {
        const orbit = keepOutOfSun(v.orbit, ctx.earthAu);
        if (orbit !== v.orbit) v = { ...v, orbit };
      }
      moved = !viewsClose(v, view);
      last = moved ? v : view;
      looking = last.descent > 0;
      controls.enabled = !looking;
      // Pulling against the ground widens the view a little (the labels follow this pose).
      const widen = 1 + (PULL_WIDEN * pull) / TAKE_OFF_PULL_E;
      const posed =
        pull > 0 ? { ...last, look: { ...last.look, fovDeg: last.look.fovDeg * widen } } : last;
      const pose = viewPose(posed, ctx.earthAu, ctx.frame, camera.aspect);
      apply(last, pose, ctx.earthAu);
      return { view: last, pose };
    },
    moving: () => interacting || moved || pending || pull > 0,
  };
}
