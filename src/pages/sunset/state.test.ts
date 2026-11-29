import { describe, expect, it } from "vitest";
import { dot, type Vec3 } from "../../lib/astro";
import { camera } from "./render/skyGeometry";
import {
  CAM_EL_MAX_DEG,
  CAM_EL_MIN_DEG,
  dragCameraDeg,
  SKY_KEY_STEP_PX,
  skyKeyDragPx,
} from "./state";

/** Screen position (x right, y up) of `v` seen by the camera at (az, el). */
function screen(c: { azDeg: number; elDeg: number }, v: Vec3): [number, number] {
  const cam = camera(c.azDeg, c.elDeg);
  return [dot(v, cam.r), dot(v, cam.u)];
}

describe("dragCameraDeg", () => {
  const start = { azDeg: 208, elDeg: 20 };
  // The point of the sphere that faces the camera: the part the reader grabs.
  const front = (): Vec3 => {
    const f = camera(start.azDeg, start.elDeg).f;
    return [-f[0], -f[1], -f[2]];
  };

  it("moves the grabbed front of the sphere with the pointer (right → right)", () => {
    const moved = dragCameraDeg(start, 40, 0);
    expect(screen(moved, front())[0]).toBeGreaterThan(screen(start, front())[0]);
    const back = dragCameraDeg(start, -40, 0);
    expect(screen(back, front())[0]).toBeLessThan(screen(start, front())[0]);
  });

  it("moves it down when dragging down, within the elevation limits", () => {
    const moved = dragCameraDeg(start, 0, 30);
    expect(screen(moved, front())[1]).toBeLessThan(screen(start, front())[1]);
    expect(dragCameraDeg(start, 0, 10_000).elDeg).toBe(CAM_EL_MAX_DEG);
    expect(dragCameraDeg(start, 0, -10_000).elDeg).toBe(CAM_EL_MIN_DEG);
  });
});

describe("skyKeyDragPx", () => {
  it("maps the arrow keys to drags in their direction (screen y down)", () => {
    expect(skyKeyDragPx("ArrowRight", false)).toEqual({ dx: SKY_KEY_STEP_PX, dy: 0 });
    expect(skyKeyDragPx("ArrowLeft", false)).toEqual({ dx: -SKY_KEY_STEP_PX, dy: 0 });
    expect(skyKeyDragPx("ArrowUp", false)).toEqual({ dx: 0, dy: -SKY_KEY_STEP_PX });
    expect(skyKeyDragPx("ArrowDown", false)).toEqual({ dx: 0, dy: SKY_KEY_STEP_PX });
  });

  it("takes bigger steps with Shift and ignores other keys", () => {
    expect(skyKeyDragPx("ArrowRight", true)?.dx).toBe(4 * SKY_KEY_STEP_PX);
    expect(skyKeyDragPx("Enter", false)).toBeNull();
    expect(skyKeyDragPx("a", true)).toBeNull();
  });
});
