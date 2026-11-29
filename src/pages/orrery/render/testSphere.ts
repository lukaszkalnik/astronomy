/**
 * The scaffold's test object (task 0025): a lit sphere with lines of
 * latitude and longitude and its axis, tilted like the Earth's. Replaced by
 * the real bodies in task 0027.
 */
import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshLambertMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
} from "three";
import { OBLIQUITY_J2000_DEG } from "../../../lib/astro";
import { earthAxisWorld, toRenderFrame } from "../frame";
import { sphereGridPositions } from "./sphereGrid";
import type { SceneTheme } from "./theme";

export interface TestSphere {
  /** Add this to the scene. */
  readonly object: Group;
  /** Turn the sphere about its axis (rad). */
  setSpin(angleRad: number): void;
  dispose(): void;
}

export function createTestSphere(theme: SceneTheme): TestSphere {
  const sphereGeo = new SphereGeometry(1, 96, 48);
  const sphereMat = new MeshLambertMaterial({ color: theme.sphere });
  const gridGeo = new BufferGeometry();
  gridGeo.setAttribute(
    "position",
    new Float32BufferAttribute(sphereGridPositions(1.004, 30, 96), 3),
  );
  const gridMat = new LineBasicMaterial({ color: theme.grid, transparent: true, opacity: 0.55 });
  const axisGeo = new BufferGeometry();
  axisGeo.setAttribute("position", new Float32BufferAttribute([0, -1.45, 0, 0, 1.45, 0], 3));
  const axisMat = new LineBasicMaterial({ color: theme.axis });

  // spinning: the sphere and its grid turn about the local y axis …
  const spinning = new Group();
  spinning.add(new Mesh(sphereGeo, sphereMat), new LineSegments(gridGeo, gridMat));
  // … and the whole thing is tilted so the local y axis is the Earth's axis.
  const tilted = new Group();
  tilted.add(spinning, new LineSegments(axisGeo, axisMat));
  const axis = new Vector3(...toRenderFrame(earthAxisWorld(OBLIQUITY_J2000_DEG)));
  tilted.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), axis));

  return {
    object: tilted,
    setSpin(angleRad) {
      spinning.rotation.y = angleRad;
    },
    dispose() {
      for (const d of [sphereGeo, sphereMat, gridGeo, gridMat, axisGeo, axisMat]) d.dispose();
    },
  };
}
