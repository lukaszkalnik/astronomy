import { describe, expect, it } from "vitest";
import {
  IDENTITY_MAT3,
  mulMat3,
  mulMat3Vec3,
  rotationXMat3,
  rotationZMat3,
  transposeMat3,
  type Mat3,
} from "./mat3";

const expectMatClose = (a: Mat3, b: Mat3): void => {
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) expect(a[i]?.[j]).toBeCloseTo(b[i]?.[j] ?? NaN, 12);
};

describe("mat3", () => {
  it("rotations follow the right-hand rule", () => {
    const x = mulMat3Vec3(rotationZMat3(90), [1, 0, 0]);
    expect(x[0]).toBeCloseTo(0, 12);
    expect(x[1]).toBeCloseTo(1, 12);
    const y = mulMat3Vec3(rotationXMat3(90), [0, 1, 0]);
    expect(y[1]).toBeCloseTo(0, 12);
    expect(y[2]).toBeCloseTo(1, 12);
  });
  it("transpose inverts a rotation; product applies the right factor first", () => {
    const r = mulMat3(rotationXMat3(23.4), rotationZMat3(117));
    expectMatClose(mulMat3(transposeMat3(r), r), IDENTITY_MAT3);
    const v = mulMat3Vec3(r, [0.3, -0.5, 0.8]);
    const stepwise = mulMat3Vec3(
      rotationXMat3(23.4),
      mulMat3Vec3(rotationZMat3(117), [0.3, -0.5, 0.8]),
    );
    v.forEach((c, i) => expect(c).toBeCloseTo(stepwise[i] ?? NaN, 12));
  });
  it("identity leaves vectors unchanged", () => {
    expect(mulMat3Vec3(IDENTITY_MAT3, [1, 2, 3])).toEqual([1, 2, 3]);
  });
});
