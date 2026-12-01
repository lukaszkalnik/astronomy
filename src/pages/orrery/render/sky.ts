/**
 * The surface scene (task 0029): what the observer sees around them – a sky
 * dome coloured by the Sun's altitude (day, twilight, night), the Sun and the
 * Moon at their directions and angular sizes (the Moon lit from the Sun, so
 * its phase and the tilt of its lit side are right), the brightest stars and
 * the five naked-eye planets (tasks 0036, 0037), the ground hiding
 * everything below the horizon, the horizon line and altitude circles.
 * It is its own small scene in the observer's local frame (east, north, up;
 * frame.ts `localToRenderFrame`), drawn over the space scene with the same
 * orientation and faded in at the end of the descent. Only directions
 * matter here, so it is unit-sized: no precision issues at the observer's eye.
 *
 * Projection (task 0040): every material's vertex shader projects with the
 * family of projection.ts (perspective … stereographic) instead of the
 * camera's projection matrix, so the ground view can show more than 180°.
 * The meshes are fine enough (≤ 7.5° per segment) that their straight edges
 * on screen follow the curved images of the sky's circles.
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
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  type Material,
  type Object3D,
  type WebGLRenderer,
} from "three";
import { BRIGHT_STARS, PLANETS, RAD_PER_DEG, type Vec3 } from "../../../lib/astro";
import { localToRenderFrame } from "../frame";
import { angleAtDistance, PROJECTION_EDGE, radialDistance } from "../projection";
import { starBrightness, type Sky, type SkyLight } from "../sky";
import type { SceneTheme } from "./theme";

/** Radii of the layers (scene units; only their order matters). */
const DOME_R = 100;
const STAR_R = 95;
const BODY_R = 90;
const GROUND_R = 80;
const LINE_R = 79;
/** Altitude circles (deg). */
const GRID_ALTITUDES_DEG = [30, 60];
/**
 * The Sun's glow: this many true solar radii, but never less than this angle
 * (deg), so it reads at true size – and at least `SUN_GLOW_SHOWN_RADII` times
 * the disc as drawn (enlarged on the ground, task 0040).
 */
const SUN_GLOW_RADII = 7;
const SUN_GLOW_MIN_DEG = 3;
const SUN_GLOW_SHOWN_RADII = 2.5;
/**
 * Stars (task 0036): drawn as round points in three sizes (CSS px; three.js
 * scales them by the pixel ratio), the brightest largest; `STAR_SIZE_MAGS`
 * are the upper magnitude bounds of the first two sizes.
 */
const STAR_SIZES_PX = [4, 3, 2];
const STAR_SIZE_MAGS = [0.5, 1.8];
/**
 * Planets (task 0037): a point each, a little larger than the stars of the
 * same brightness – 6 px brighter than magnitude −1 (Venus, Jupiter, Mars
 * near opposition), 5 px brighter than 1, else 4 px.
 */
const PLANET_SIZES_PX = [6, 5, 4];
const PLANET_SIZE_MAGS = [-1, 1];
/** Strong, so the lit side saturates close to the terminator: the phase reads crisply (Lambert alone fades it). */
const SUN_LIGHT_INTENSITY = 8;

export interface SkyFrameInput {
  /**
   * Camera orientation in the local frame (east, north, up), its field of
   * view from the bottom to the top edge, its projection (0 = perspective …
   * 1 = stereographic, projection.ts) and the view's aspect.
   */
  forward: Vec3;
  up: Vec3;
  fovDeg: number;
  stereo: number;
  aspect: number;
  sky: Sky;
  light: SkyLight;
  /** Opacity over the space scene, 0 … 1. */
  fade: number;
  /** Size factor for the Sun and Moon discs (1 = true size). */
  bodyScale: number;
  /** How far the horizon (ground's edge, horizon line) lies below the level, deg (pose.ts). */
  horizonDipDeg: number;
  /** How visible the stars are, 0 (day) … 1 (dark night) – sky.ts `starVisibility`. */
  starVisibility: number;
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

/** A round, soft-edged dot for the stars. */
function dotTexture(): CanvasTexture {
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.5, "#fff");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new CanvasTexture(canvas);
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

/** Uniforms of the projection, shared by every material of the scene. */
interface ProjectionUniforms {
  uSkyStereo: { value: number };
  /** Screen units (NDC) per unit of `radialDistance`, across and up. */
  uSkyScale: { value: [number, number] };
  /** Vertices with cos(angle off the centre) below this are culled. */
  uSkyCullCos: { value: number };
}

/**
 * The projection of projection.ts in GLSL, run after three.js's
 * `project_vertex` (which leaves the view-space position in `mvPosition`).
 * Vertices further off the view's centre than `uSkyCullCos` allows (well
 * outside the view, see `cullCos`) are pushed beyond the far plane, so
 * triangles wholly outside are clipped away instead of rasterised – on a
 * wide view the far side of the dome would otherwise be drawn as huge
 * triangles around the screen (a software renderer pays for each). Near the
 * projection's far point the distance is capped; those vertices are culled too.
 */
const PROJECT_GLSL = /* glsl */ `
{
  vec3 skyDir = normalize(mvPosition.xyz);
  float skyCos = -skyDir.z;
  float skySin = length(skyDir.xy);
  float skyDen = max(skyCos + uSkyStereo, ${PROJECTION_EDGE.toFixed(3)});
  vec2 skyAcross = skySin > 1e-9 ? skyDir.xy / skySin : vec2(0.0);
  float skyR = (1.0 + uSkyStereo) * skySin / skyDen;
  gl_Position = vec4(skyAcross * skyR * uSkyScale, skyCos < uSkyCullCos ? 2.0 : 0.0, 1.0);
}
`;

/**
 * Longer than any edge of the scene's meshes as seen from the observer
 * (deg): the dome's 15° cells have a diagonal of about 21°, the enlarged
 * Sun's glow square about 30°. A vertex this much beyond the view's corner
 * never shares a triangle with one inside the view.
 */
const MESH_EDGE_DEG = 40;

/** cos of the angle off the centre beyond which vertices are culled (see PROJECT_GLSL). */
function cullCos(fovDeg: number, aspect: number, stereo: number): number {
  const rTop = radialDistance((fovDeg / 2) * RAD_PER_DEG, stereo);
  const cornerRad = angleAtDistance(Math.hypot(rTop, rTop * aspect), stereo);
  // Perspective cannot show 90° off the centre: what lies behind is culled anyway.
  const limitRad = Math.min(cornerRad + MESH_EDGE_DEG * RAD_PER_DEG, Math.acos(-stereo) - 0.05);
  return Math.cos(Math.max(limitRad, 0));
}

/** Make `material` project with the scene's projection (see PROJECT_GLSL). */
function useSkyProjection(material: Material, uniforms: ProjectionUniforms): void {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader =
      /* glsl */ "uniform float uSkyStereo;\nuniform vec2 uSkyScale;\nuniform float uSkyCullCos;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `#include <project_vertex>\n${PROJECT_GLSL}`,
      );
  };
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
  const projection: ProjectionUniforms = {
    uSkyStereo: { value: 0 },
    uSkyScale: { value: [1, 1] },
    uSkyCullCos: { value: -1 },
  };
  const track = <M extends Material>(m: M): M => {
    m.depthTest = false;
    m.depthWrite = false;
    m.transparent = true;
    useSkyProjection(m, projection);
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
    star: c(theme.skyStar),
    starWarm: c(theme.skyStarWarm),
    planet: c(theme.skyPlanet),
    planetMars: c(theme.skyPlanetMars),
    groundDay: c(theme.groundDay),
    groundNight: c(theme.groundNight),
  };

  // Sky dome: vertex colours, recomputed when the Sun moves; 15° cells (smooth enough for the
  // gradient, which has no edge on screen; fewer cells are cheaper for a software renderer).
  const domeGeo = new SphereGeometry(DOME_R, 24, 12);
  const domeColors = new Float32BufferAttribute(
    new Float32Array(domeGeo.attributes.position!.count * 3),
    3,
  );
  domeGeo.setAttribute("color", domeColors);
  const domeMat = track(new MeshBasicMaterial({ vertexColors: true, side: BackSide }));
  scene.add(layer(new Mesh(domeGeo, domeMat), 0));

  // Stars: one point cloud per size; positions and brightness set per frame.
  const dotTex = dotTexture();
  const starGroups = STAR_SIZES_PX.map((sizePx, i) => {
    const lo = i === 0 ? -Infinity : (STAR_SIZE_MAGS[i - 1] ?? Infinity);
    const hi = STAR_SIZE_MAGS[i] ?? Infinity;
    // Indices into BRIGHT_STARS (and so into `Sky.stars`, which keeps its order).
    const members = BRIGHT_STARS.flatMap((s, k) => (s[2] >= lo && s[2] < hi ? [k] : []));
    const geo = new BufferGeometry();
    const position = new Float32BufferAttribute(new Float32Array(members.length * 3), 3);
    const color = new Float32BufferAttribute(new Float32Array(members.length * 3), 3);
    geo.setAttribute("position", position);
    geo.setAttribute("color", color);
    const mat = track(
      new PointsMaterial({
        size: sizePx,
        sizeAttenuation: false,
        map: dotTex,
        vertexColors: true,
        blending: AdditiveBlending,
      }),
    );
    const points = layer(new Points(geo, mat), 0.5);
    scene.add(points);
    return { points, geo, members, position, color };
  });

  // Planets: one point each (their size changes with the magnitude).
  const planetPoints = PLANETS.map(() => {
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(new Float32Array(3), 3));
    geo.setAttribute("color", new Float32BufferAttribute(new Float32Array(3), 3));
    const mat = track(
      new PointsMaterial({
        size: 4,
        sizeAttenuation: false,
        map: dotTex,
        vertexColors: true,
        blending: AdditiveBlending,
      }),
    );
    const points = layer(new Points(geo, mat), 0.5);
    scene.add(points);
    return { points, geo, mat };
  });

  // Sun: a bright disc with a glow.
  const sunGeo = new SphereGeometry(1, 32, 16);
  // Added to the sky and its glow, so the disc is the brightest spot (white by day).
  const sunMat = track(new MeshBasicMaterial({ color: theme.sun, blending: AdditiveBlending }));
  const sun = layer(new Mesh(sunGeo, sunMat), 2);
  // The glow: a square facing the observer (a sprite would skip the projection's widening off centre).
  const glowTex = glowTexture(theme.sunGlow);
  const glowGeo = new PlaneGeometry(1, 1);
  const glowMat = track(new MeshBasicMaterial({ map: glowTex, blending: AdditiveBlending }));
  const glow = layer(new Mesh(glowGeo, glowMat), 1);
  scene.add(glow, sun);

  // Moon: lit by the Sun; added to the sky (additive), so its dark part shows the sky behind it,
  // lightened a little (`emissive`, like earthshine), so the whole disc reads, not only the lit part (task 0040).
  const moonGeo = new SphereGeometry(1, 48, 24);
  const moonMat = track(
    new MeshLambertMaterial({
      color: theme.moon,
      emissive: theme.skyMoonDark,
      blending: AdditiveBlending,
    }),
  );
  const moon = layer(new Mesh(moonGeo, moonMat), 3);
  const sunlight = new DirectionalLight(0xffffff, SUN_LIGHT_INTENSITY);
  scene.add(moon, sunlight);

  // Ground: the lower half of a sphere, opaque, hiding the Sun and the Moon below the horizon.
  const groundGeo = new SphereGeometry(GROUND_R, 48, 12, 0, 2 * Math.PI, Math.PI / 2, Math.PI / 2);
  const groundMat = track(new MeshBasicMaterial({ color: theme.groundDay, side: BackSide }));
  const ground = layer(new Mesh(groundGeo, groundMat), 4);
  scene.add(ground);

  // Horizon and altitude circles.
  const horizonMat = track(new LineBasicMaterial({ color: theme.horizonLine }));
  const gridMat = track(new LineBasicMaterial({ color: theme.gridLine }));
  const horizonLine = layer(altitudeCircle(0, horizonMat), 5);
  const lines = [
    horizonLine,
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
      // In twilight the sky glows orange on the Sun's side, low down and about
      // a third of the way round the horizon; the far side keeps the cool
      // twilight colour (task 0036, after twilight photos: the glow is local).
      const h = Math.hypot(x, z) || 1;
      const towardsSun = Math.max(0, (x * sx + z * sz) / (h * sunH));
      const g = light.twilight * towardsSun ** 2 * (1 - k) ** 1.5;
      mix.lerp(palette.twilightGlow, g * 0.9);
      domeColors.setXYZ(i, mix.r, mix.g, mix.b);
    }
    domeColors.needsUpdate = true;
    groundMat.color
      .copy(palette.groundNight)
      .lerp(palette.groundDay, Math.min(1, light.day + 0.35 * light.twilight));
  };

  /** Put the stars where they stand now, as bright as the sky lets them be. */
  const placeStars = (sky: Sky, visibility: number): void => {
    for (const g of starGroups) {
      g.points.visible = visibility > 0;
      if (!g.points.visible) continue;
      g.members.forEach((k, i) => {
        const star = sky.stars[k];
        if (!star) return;
        const [x, y, z] = toRender(star.dir);
        g.position.setXYZ(i, x * STAR_R, y * STAR_R, z * STAR_R);
        mix.copy(star.warm ? palette.starWarm : palette.star);
        mix.multiplyScalar(starBrightness(star.mag, visibility));
        g.color.setXYZ(i, mix.r, mix.g, mix.b);
      });
      g.position.needsUpdate = true;
      g.color.needsUpdate = true;
    }
  };

  /** Put the planets where they stand now, sized and lit by their magnitude like the stars. */
  const placePlanets = (sky: Sky, visibility: number): void => {
    sky.planets.forEach((planet, i) => {
      const p = planetPoints[i];
      if (!p) return;
      const brightness = starBrightness(planet.mag, visibility);
      p.points.visible = brightness > 0;
      if (!p.points.visible) return;
      const [x, y, z] = toRender(planet.dir);
      p.geo.attributes.position!.setXYZ(0, x * STAR_R, y * STAR_R, z * STAR_R);
      mix.copy(planet.key === "mars" ? palette.planetMars : palette.planet);
      mix.multiplyScalar(brightness);
      p.geo.attributes.color!.setXYZ(0, mix.r, mix.g, mix.b);
      p.geo.attributes.position!.needsUpdate = true;
      p.geo.attributes.color!.needsUpdate = true;
      const sizeAt = PLANET_SIZE_MAGS.findIndex((m) => planet.mag < m);
      p.mat.size = PLANET_SIZES_PX[sizeAt === -1 ? PLANET_SIZES_PX.length - 1 : sizeAt] ?? 4;
    });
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
      const glowRadius = Math.max(
        tan(sky.sun.radiusDeg) * SUN_GLOW_RADII,
        tan(SUN_GLOW_MIN_DEG),
        sunRadius * SUN_GLOW_SHOWN_RADII,
      );
      place(glow, sky.sun.dir, glowRadius * 2);
      glow.lookAt(0, 0, 0);
      const moonRadius = tan(sky.moon.radiusDeg * input.bodyScale);
      place(moon, sky.moon.dir, moonRadius);
      // Wholly below the horizon (behind the opaque ground): not drawn at all. Enlarged in a
      // wide view, the glow's square is tens of degrees wide – filling it costs a phone's GPU.
      const reachDeg = (r: number): number => Math.atan(r / BODY_R) / RAD_PER_DEG;
      const floorDeg = -Math.max(0, input.horizonDipDeg);
      sun.visible = sky.sun.altDeg + reachDeg(sunRadius) > floorDeg;
      glow.visible = sky.sun.altDeg + reachDeg(glowRadius * Math.SQRT2) > floorDeg;
      moon.visible = sky.moon.altDeg + reachDeg(moonRadius) > floorDeg;
      sunlight.position.set(...toRender(sky.moonToSun));
      placeStars(sky, input.starVisibility);
      placePlanets(sky, input.starVisibility);
      // Lowering the ground and the horizon line by R · tan(dip) puts their edge `dip` below the level.
      const dipTan = Math.tan(Math.max(0, input.horizonDipDeg) * RAD_PER_DEG);
      ground.position.y = -GROUND_R * dipTan;
      horizonLine.position.y = -LINE_R * dipTan;
      for (const m of materials) m.opacity = input.fade;

      // The projection is the shader's; the camera only gives the orientation.
      const halfHeight = radialDistance((input.fovDeg / 2) * RAD_PER_DEG, input.stereo);
      projection.uSkyStereo.value = input.stereo;
      projection.uSkyScale.value = [1 / (halfHeight * input.aspect), 1 / halfHeight];
      projection.uSkyCullCos.value = cullCos(input.fovDeg, input.aspect, input.stereo);
      camera.position.set(0, 0, 0);
      camera.up.set(...toRender(input.up));
      camera.lookAt(...toRender(input.forward));
      renderer.clearDepth();
      renderer.render(scene, camera);
    },
    dispose() {
      for (const m of materials) m.dispose();
      for (const g of [
        domeGeo,
        sunGeo,
        glowGeo,
        moonGeo,
        groundGeo,
        ...lines.map((l) => l.geometry),
      ]) {
        g.dispose();
      }
      glowTex.dispose();
      dotTex.dispose();
      for (const g of starGroups) g.geo.dispose();
      for (const p of planetPoints) p.geo.dispose();
    },
  };
}
