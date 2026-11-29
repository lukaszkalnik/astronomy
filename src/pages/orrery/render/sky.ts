/**
 * The surface scene (task 0029): what the observer sees around them – a sky
 * dome coloured by the Sun's altitude (day, twilight, night), the Sun and the
 * Moon at their directions and angular sizes (the Moon lit from the Sun, so
 * its phase and the tilt of its lit side are right), the ground hiding
 * everything below the horizon, the horizon line and altitude circles.
 * It is its own small scene in the observer's local frame (east, north, up;
 * frame.ts `localToRenderFrame`), drawn over the space scene with the same
 * orientation and faded in at the end of the descent. Only directions
 * matter here, so it is unit-sized: no precision issues at the observer's eye.
 */
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  type Material,
  type Object3D,
  type WebGLRenderer,
} from "three";
import { RAD_PER_DEG, type Vec3 } from "../../../lib/astro";
import { localToRenderFrame } from "../frame";
import type { Sky, SkyLight } from "../sky";
import type { SceneTheme } from "./theme";

/** Radii of the layers (scene units; only their order matters). */
const DOME_R = 100;
const BODY_R = 90;
const GROUND_R = 80;
const LINE_R = 79;
/** Altitude circles (deg). */
const GRID_ALTITUDES_DEG = [30, 60];
/** The Sun's glow: this many solar radii, but never less than this angle (deg), so it reads at true size. */
const SUN_GLOW_RADII = 7;
const SUN_GLOW_MIN_DEG = 3;
/** Strong, so the lit side saturates close to the terminator: the phase reads crisply (Lambert alone fades it). */
const SUN_LIGHT_INTENSITY = 8;

export interface SkyFrameInput {
  /** Camera orientation in the local frame (east, north, up), its field of view and the view's aspect. */
  forward: Vec3;
  up: Vec3;
  fovDeg: number;
  aspect: number;
  sky: Sky;
  light: SkyLight;
  /** Opacity over the space scene, 0 … 1. */
  fade: number;
  /** Size factor for the Sun and Moon discs (1 = true size). */
  bodyScale: number;
}

export interface SkyLayer {
  /** Draw the surface scene over what the renderer already holds (depth cleared). */
  render(renderer: WebGLRenderer, input: SkyFrameInput): void;
  dispose(): void;
}

const toRender = (v: Vec3): Vec3 => localToRenderFrame(v);

/** A radial glow drawn once into a small canvas (as for the Sun in space, bodies.ts). */
function glowTexture(color: string): CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, color);
    g.addColorStop(0.15, color);
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** A circle at altitude `altDeg` around the observer (render frame of the surface scene). */
function altitudeCircle(altDeg: number, material: LineBasicMaterial): LineLoop {
  const points: number[] = [];
  const r = LINE_R * Math.cos(altDeg * RAD_PER_DEG);
  const y = LINE_R * Math.sin(altDeg * RAD_PER_DEG);
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * 2 * Math.PI;
    points.push(r * Math.cos(a), y, r * Math.sin(a));
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(points, 3));
  return new LineLoop(geo, material);
}

/** Overlay objects are drawn in a fixed order, without depth: dome, Sun, Moon, ground, lines. */
function layer<T extends Object3D>(o: T, order: number): T {
  o.renderOrder = order;
  o.frustumCulled = false;
  return o;
}

export function createSkyLayer(theme: SceneTheme): SkyLayer {
  const scene = new Scene();
  const camera = new PerspectiveCamera(60, 1, 0.1, 1000);
  const materials: Material[] = [];
  const track = <M extends Material>(m: M): M => {
    m.depthTest = false;
    m.depthWrite = false;
    m.transparent = true;
    materials.push(m);
    return m;
  };
  const c = (css: string): Color => new Color(css);
  const palette = {
    dayZenith: c(theme.skyDayZenith),
    dayHorizon: c(theme.skyDayHorizon),
    twilightZenith: c(theme.skyTwilightZenith),
    twilightHorizon: c(theme.skyTwilightHorizon),
    twilightGlow: c(theme.skyTwilightGlow),
    nightZenith: c(theme.skyNightZenith),
    nightHorizon: c(theme.skyNightHorizon),
    groundDay: c(theme.groundDay),
    groundNight: c(theme.groundNight),
  };

  // Sky dome: vertex colours, recomputed when the Sun moves.
  const domeGeo = new SphereGeometry(DOME_R, 48, 24);
  const domeColors = new Float32BufferAttribute(
    new Float32Array(domeGeo.attributes.position!.count * 3),
    3,
  );
  domeGeo.setAttribute("color", domeColors);
  const domeMat = track(new MeshBasicMaterial({ vertexColors: true, side: BackSide }));
  scene.add(layer(new Mesh(domeGeo, domeMat), 0));

  // Sun: a bright disc with a glow.
  const sunGeo = new SphereGeometry(1, 32, 16);
  // Added to the sky and its glow, so the disc is the brightest spot (white by day).
  const sunMat = track(new MeshBasicMaterial({ color: theme.sun, blending: AdditiveBlending }));
  const sun = layer(new Mesh(sunGeo, sunMat), 2);
  const glowTex = glowTexture(theme.sunGlow);
  const glowMat = track(new SpriteMaterial({ map: glowTex, blending: AdditiveBlending }));
  const glow = layer(new Sprite(glowMat), 1);
  scene.add(glow, sun);

  // Moon: lit only by the Sun; added to the sky (additive), so its dark part shows the sky behind it.
  const moonGeo = new SphereGeometry(1, 48, 24);
  const moonMat = track(new MeshLambertMaterial({ color: theme.moon, blending: AdditiveBlending }));
  const moon = layer(new Mesh(moonGeo, moonMat), 3);
  const sunlight = new DirectionalLight(0xffffff, SUN_LIGHT_INTENSITY);
  scene.add(moon, sunlight);

  // Ground: the lower half of a sphere, opaque, hiding the Sun and the Moon below the horizon.
  const groundGeo = new SphereGeometry(GROUND_R, 48, 12, 0, 2 * Math.PI, Math.PI / 2, Math.PI / 2);
  const groundMat = track(new MeshBasicMaterial({ color: theme.groundDay, side: BackSide }));
  scene.add(layer(new Mesh(groundGeo, groundMat), 4));

  // Horizon and altitude circles.
  const horizonMat = track(new LineBasicMaterial({ color: theme.horizonLine }));
  const gridMat = track(new LineBasicMaterial({ color: theme.gridLine }));
  const lines = [
    layer(altitudeCircle(0, horizonMat), 5),
    ...GRID_ALTITUDES_DEG.map((a) => layer(altitudeCircle(a, gridMat), 5)),
  ];
  scene.add(...lines);

  const mix = new Color();
  const zenith = new Color();
  const horizon = new Color();
  let shadedFor = "";

  /** Colour the dome for the Sun's direction and the light mix (cached by both). */
  const shadeDome = (sunDir: Vec3, light: SkyLight): void => {
    const key = `${sunDir.map((x) => x.toFixed(3)).join()}|${light.day.toFixed(3)}|${light.twilight.toFixed(3)}`;
    if (key === shadedFor) return;
    shadedFor = key;
    zenith
      .copy(palette.nightZenith)
      .multiplyScalar(light.night)
      .add(mix.copy(palette.twilightZenith).multiplyScalar(light.twilight))
      .add(mix.copy(palette.dayZenith).multiplyScalar(light.day));
    horizon
      .copy(palette.nightHorizon)
      .multiplyScalar(light.night)
      .add(mix.copy(palette.twilightHorizon).multiplyScalar(light.twilight))
      .add(mix.copy(palette.dayHorizon).multiplyScalar(light.day));
    const [sx, , sz] = toRender(sunDir);
    const sunH = Math.hypot(sx, sz) || 1;
    const pos = domeGeo.attributes.position!;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / DOME_R;
      const y = pos.getY(i) / DOME_R;
      const z = pos.getZ(i) / DOME_R;
      // Horizon colour low down, zenith colour high up.
      const k = Math.sqrt(Math.max(0, y));
      mix.copy(horizon).lerp(zenith, k);
      // In twilight the sky glows on the Sun's side, near the horizon.
      const h = Math.hypot(x, z) || 1;
      const towardsSun = Math.max(0, (x * sx + z * sz) / (h * sunH));
      const g = light.twilight * towardsSun ** 3 * (1 - k);
      mix.lerp(palette.twilightGlow, g * 0.8);
      domeColors.setXYZ(i, mix.r, mix.g, mix.b);
    }
    domeColors.needsUpdate = true;
    groundMat.color
      .copy(palette.groundNight)
      .lerp(palette.groundDay, Math.min(1, light.day + 0.35 * light.twilight));
  };

  const place = (o: Object3D, dir: Vec3, radius: number): void => {
    o.position.set(...toRender(dir)).multiplyScalar(BODY_R);
    o.scale.setScalar(radius);
  };

  return {
    render(renderer, input) {
      const { sky } = input;
      shadeDome(sky.sun.dir, input.light);
      const tan = (deg: number): number => BODY_R * Math.tan(deg * RAD_PER_DEG);
      const sunRadius = tan(sky.sun.radiusDeg * input.bodyScale);
      place(sun, sky.sun.dir, sunRadius);
      place(glow, sky.sun.dir, Math.max(sunRadius * SUN_GLOW_RADII, tan(SUN_GLOW_MIN_DEG)) * 2);
      place(moon, sky.moon.dir, tan(sky.moon.radiusDeg * input.bodyScale));
      sunlight.position.set(...toRender(sky.moonToSun));
      for (const m of materials) m.opacity = input.fade;

      camera.fov = input.fovDeg;
      camera.aspect = input.aspect;
      camera.updateProjectionMatrix();
      camera.position.set(0, 0, 0);
      camera.up.set(...toRender(input.up));
      camera.lookAt(...toRender(input.forward));
      renderer.clearDepth();
      renderer.render(scene, camera);
    },
    dispose() {
      for (const m of materials) m.dispose();
      for (const g of [domeGeo, sunGeo, moonGeo, groundGeo, ...lines.map((l) => l.geometry)]) {
        g.dispose();
      }
      glowTex.dispose();
    },
  };
}
