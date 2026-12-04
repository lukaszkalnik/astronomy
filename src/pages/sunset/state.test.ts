import { describe, expect, it } from "vitest";
import { createState, viewAfterDrag } from "./state";

describe("viewAfterDrag", () => {
  it("runs the whole control across the figure width, clamped to 0…1", () => {
    expect(viewAfterDrag(0, 300, 600)).toBeCloseTo(0.5, 12);
    expect(viewAfterDrag(0.5, -150, 600)).toBeCloseTo(0.25, 12);
    expect(viewAfterDrag(0.9, 600, 600)).toBe(1);
    expect(viewAfterDrag(0.1, -600, 600)).toBe(0);
    expect(viewAfterDrag(0.2, 10, 0)).toBeCloseTo(1, 12); // no width: still finite
  });
});

describe("createState", () => {
  it("starts in the side view; a URL view counts as set", () => {
    expect(createState(false)).toMatchObject({ view: 0, viewSet: false, playing: true });
    expect(createState(true, { view: 0.5 })).toMatchObject({
      view: 0.5,
      viewSet: true,
      playing: false,
    });
  });
});
