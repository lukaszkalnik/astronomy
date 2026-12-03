/**
 * Orbit lines (task 0027): the Earth's orbit as a solid line, the Moon's as a
 * dashed one, so they differ by more than colour. Points arrive in the render
 * frame (already converted by the renderer). The Earth's orbit is drawn as
 * the parts in front of the camera, fading with distance (orbitLine.ts, task 0046).
 */
import {
  BufferGeometry,
  DynamicDrawUsage,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineDashedMaterial,
  LineLoop,
  LineSegments,
} from "three";
import type { Vec3 } from "../../../lib/astro";

/** Dash and gap of the dashed line, as fractions of the orbit's mean radius. */
const DASH_RADII = 0.1;
const GAP_RADII = 0.07;

export interface OrbitLine {
  readonly object: LineLoop;
  /** Replace the points (closed loop, render frame, relative to the line's parent). */
  setPoints(points: readonly Vec3[]): void;
  dispose(): void;
}

export function createOrbitLine(color: string, dashed: boolean): OrbitLine {
  const geo = new BufferGeometry();
  const mat = dashed
    ? new LineDashedMaterial({ color, dashSize: 1, gapSize: 1 })
    : new LineBasicMaterial({ color });
  const object = new LineLoop(geo, mat);
  // The loop's bounding sphere changes with every update; it is always in view anyway.
  object.frustumCulled = false;
  return {
    object,
    setPoints(points) {
      const attr = geo.getAttribute("position");
      if (attr?.count === points.length) {
        points.forEach(([x, y, z], i) => attr.setXYZ(i, x, y, z));
        attr.needsUpdate = true;
      } else {
        geo.setAttribute("position", new Float32BufferAttribute(points.flat(), 3));
      }
      if (mat instanceof LineDashedMaterial) {
        const meanRadius = points.reduce((s, p) => s + Math.hypot(...p), 0) / points.length;
        mat.dashSize = meanRadius * DASH_RADII;
        mat.gapSize = meanRadius * GAP_RADII;
        object.computeLineDistances();
      }
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}

/** Open polylines with an opacity per point (render frame), e.g. from orbitLine.ts `orbitInFront`. */
export interface FadingLine {
  readonly object: LineSegments;
  setParts(parts: readonly (readonly { p: Vec3; alpha: number }[])[]): void;
  dispose(): void;
}

/** A solid line of `color` whose opacity follows its points (drawn as segments, so it may have gaps). */
export function createFadingLine(color: string): FadingLine {
  const geo = new BufferGeometry();
  const mat = new LineBasicMaterial({
    color,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
  });
  const object = new LineSegments(geo, mat);
  // The line's bounding sphere changes with every update; it is in view whenever it is drawn.
  object.frustumCulled = false;
  let capacity = 0;
  let position: Float32BufferAttribute | null = null;
  let colour: Float32BufferAttribute | null = null;
  return {
    object,
    setParts(parts) {
      const count = parts.reduce((n, part) => n + 2 * Math.max(0, part.length - 1), 0);
      if (!position || !colour || count > capacity) {
        capacity = Math.max(count, 2 * capacity);
        position = new Float32BufferAttribute(new Float32Array(3 * capacity), 3);
        colour = new Float32BufferAttribute(new Float32Array(4 * capacity), 4);
        position.setUsage(DynamicDrawUsage);
        colour.setUsage(DynamicDrawUsage);
        geo.setAttribute("position", position);
        geo.setAttribute("color", colour);
      }
      let v = 0;
      for (const part of parts) {
        for (let i = 1; i < part.length; i++) {
          for (const q of [part[i - 1], part[i]]) {
            if (!q) continue;
            position.setXYZ(v, q.p[0], q.p[1], q.p[2]);
            colour.setXYZW(v, 1, 1, 1, q.alpha);
            v++;
          }
        }
      }
      position.needsUpdate = true;
      colour.needsUpdate = true;
      geo.setDrawRange(0, v);
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
