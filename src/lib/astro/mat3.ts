/** 3 × 3 rotation matrices (rows of `Vec3`). Pure functions, no DOM or global state. */

import { RAD_PER_DEG } from "./angles";
import { dot, type Vec3 } from "./vec3";

/** Row-major 3 × 3 matrix: `m[i]` is row i, so `m · v = [m[0]·v, m[1]·v, m[2]·v]`. */
export type Mat3 = readonly [Vec3, Vec3, Vec3];

export const IDENTITY_MAT3: Mat3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

/** Matrix × column vector. */
export function mulMat3Vec3(m: Mat3, v: Vec3): Vec3 {
  return [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
}

/** Transpose; for a rotation matrix this is its inverse. */
export function transposeMat3(m: Mat3): Mat3 {
  return [
    [m[0][0], m[1][0], m[2][0]],
    [m[0][1], m[1][1], m[2][1]],
    [m[0][2], m[1][2], m[2][2]],
  ];
}

/** Matrix product `a · b` (apply `b` first, then `a`). */
export function mulMat3(a: Mat3, b: Mat3): Mat3 {
  const t = transposeMat3(b);
  return [mulMat3Vec3(t, a[0]), mulMat3Vec3(t, a[1]), mulMat3Vec3(t, a[2])];
}

/** Active rotation by `angleDeg` about the x axis (right-hand rule: y turns towards z). */
export function rotationXMat3(angleDeg: number): Mat3 {
  const c = Math.cos(angleDeg * RAD_PER_DEG);
  const s = Math.sin(angleDeg * RAD_PER_DEG);
  return [
    [1, 0, 0],
    [0, c, -s],
    [0, s, c],
  ];
}

/** Active rotation by `angleDeg` about the z axis (right-hand rule: x turns towards y). */
export function rotationZMat3(angleDeg: number): Mat3 {
  const c = Math.cos(angleDeg * RAD_PER_DEG);
  const s = Math.sin(angleDeg * RAD_PER_DEG);
  return [
    [c, -s, 0],
    [s, c, 0],
    [0, 0, 1],
  ];
}
