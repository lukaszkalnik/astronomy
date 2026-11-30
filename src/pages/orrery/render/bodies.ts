/**
 * The Sun, the Earth and the Moon as three.js objects (task 0027). Each is a
 * unit sphere scaled to its radius in the scene (scale.ts), so the scale
 * blend only changes `scale`, never the geometry. Positions and rotations are
 * set by the renderer from the pure layout (scene.ts, frame.ts).
 */
import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
} from "three";
import { RAD_PER_DEG, type Mat3 } from "../../../lib/astro";
import { AXIS_LENGTH_RADII } from "../labelSpots";
import type { SceneTheme } from "./theme";

/** Sphere tessellation: smooth at the sizes the space view shows; 96 × 48 cost ~20 % fps on a throttled phone. */
const SEGMENTS_W = 64;
const SEGMENTS_H = 32;
/** The glow sprite's size, in Sun radii (its gradient fades out before the edge). */
const GLOW_SIZE_RADII = 7;
/**
 * The Earth's sphere on the way down to the surface (task 0036): the coarse
 * mesh lies up to ≈ 8 km inside the true sphere, which lowered the limb by
 * about 1° below the surface scene's horizon; this one by < 0.5 km.
 */
const FINE_SEGMENTS_W = 256;
const FINE_SEGMENTS_H = 128;
/** Anisotropic filtering of the Earth's map (keeps it sharp towards the limb), at most this. */
const MAX_ANISOTROPY = 8;
/** Radius of the observer's dot, in Earth radii. */
const OBSERVER_DOT_RADII = 0.03;

export interface Body {
  /** Add this to the scene; position it in the render frame. */
  readonly object: Group;
  /** Radius in scene units (AU). */
  setRadius(radiusAu: number): void;
  dispose(): void;
}

export interface EarthBody extends Body {
  /** Tilt and spin: rotation (row-major, render frame) of the Earth-fixed axes. */
  setRotation(m: Mat3): void;
  /** Where the observer stands (task 0029): a small dot on the surface; hidden when `visible` is false. */
  setObserver(latDeg: number, lonDeg: number, visible: boolean): void;
  /** The finer sphere (on the way down to the surface) or the usual one. */
  setFine(fine: boolean): void;
}

/** A radial glow (bright centre fading to transparent) drawn once into a small canvas. */
function glowTexture(color: string): Texture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, color);
    g.addColorStop(0.2, color);
    g.addColorStop(1, "transparent");
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** The Sun: a self-luminous sphere (not lit by anything) with a soft glow around it. */
export function createSun(theme: SceneTheme): Body {
  const geo = new SphereGeometry(1, SEGMENTS_W, SEGMENTS_H);
  const mat = new MeshBasicMaterial({ color: theme.sun });
  const glowTex = glowTexture(theme.sunGlow);
  const glowMat = new SpriteMaterial({
    map: glowTex,
    blending: AdditiveBlending,
    depthWrite: false,
    transparent: true,
  });
  const glow = new Sprite(glowMat);
  glow.scale.setScalar(GLOW_SIZE_RADII);
  const object = new Group();
  object.add(glow, new Mesh(geo, mat));
  return {
    object,
    setRadius: (r) => object.scale.setScalar(r),
    dispose() {
      for (const d of [geo, mat, glowTex, glowMat]) d.dispose();
    },
  };
}

/**
 * The Earth: a sphere with the day map `textureUrl` (equirectangular,
 * longitude −180° at the left), lit by the Sun so the night side is dark,
 * and its axis as a line through the poles. `onTexture` runs once the map
 * has loaded (draw again); `maxAnisotropy` is the renderer's limit.
 */
export function createEarth(
  theme: SceneTheme,
  textureUrl: string,
  onTexture: () => void,
  maxAnisotropy = 1,
): EarthBody {
  const geo = new SphereGeometry(1, SEGMENTS_W, SEGMENTS_H);
  let fineGeo: SphereGeometry | null = null;
  const mat = new MeshLambertMaterial({ color: "#ffffff" });
  const map = new TextureLoader().load(textureUrl, (tex) => {
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = Math.max(1, Math.min(MAX_ANISOTROPY, maxAnisotropy));
    mat.map = tex;
    mat.needsUpdate = true;
    onTexture();
  });
  const axisGeo = new BufferGeometry();
  axisGeo.setAttribute(
    "position",
    new Float32BufferAttribute([0, -AXIS_LENGTH_RADII, 0, 0, AXIS_LENGTH_RADII, 0], 3),
  );
  const axisMat = new LineBasicMaterial({ color: theme.earthAxis });
  // `turned` carries tilt and spin (sphere y = North Pole); `object` only position and size.
  const turned = new Group();
  turned.matrixAutoUpdate = false;
  const dotGeo = new SphereGeometry(OBSERVER_DOT_RADII, 16, 8);
  const dotMat = new MeshBasicMaterial({ color: theme.observer });
  const dot = new Mesh(dotGeo, dotMat);
  const sphere = new Mesh(geo, mat);
  turned.add(sphere, new LineSegments(axisGeo, axisMat), dot);
  const object = new Group();
  object.add(turned);
  const m4 = new Matrix4();
  return {
    object,
    setRadius: (r) => object.scale.setScalar(r),
    setRotation(m) {
      m4.set(...m[0], 0, ...m[1], 0, ...m[2], 0, 0, 0, 0, 1);
      turned.matrix.copy(m4);
    },
    setObserver(latDeg, lonDeg, visible) {
      // Sphere axes: x → longitude 0°, −z → 90° E, y → North Pole (frame.ts).
      const p = latDeg * RAD_PER_DEG;
      const l = lonDeg * RAD_PER_DEG;
      dot.position.set(Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l));
      dot.visible = visible;
    },
    setFine(fine) {
      // Built on first use only: most visits never descend.
      if (fine) fineGeo ??= new SphereGeometry(1, FINE_SEGMENTS_W, FINE_SEGMENTS_H);
      const g = fine && fineGeo ? fineGeo : geo;
      if (sphere.geometry !== g) sphere.geometry = g;
    },
    dispose() {
      for (const d of [geo, mat, map, axisGeo, axisMat, dotGeo, dotMat]) d.dispose();
      fineGeo?.dispose();
    },
  };
}

/** The Moon: a grey sphere lit only by the Sun, so its phase follows from where it stands. */
export function createMoon(theme: SceneTheme): Body {
  const geo = new SphereGeometry(1, SEGMENTS_W, SEGMENTS_H);
  const mat = new MeshLambertMaterial({ color: theme.moon });
  const object = new Group();
  object.add(new Mesh(geo, mat));
  return {
    object,
    setRadius: (r) => object.scale.setScalar(r),
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
