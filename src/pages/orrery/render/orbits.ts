/**
 * Orbit lines (task 0027): the Earth's orbit as a solid line, the Moon's as a
 * dashed one, so they differ by more than colour. Points arrive in the render
 * frame (already converted by the renderer).
 */
import {
  BufferGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineDashedMaterial,
  LineLoop,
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
