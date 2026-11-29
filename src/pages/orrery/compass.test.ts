import { describe, expect, it } from "vitest";
import { COMPASS_POINTS, compassKey, directionKey } from "./compass";

describe("compass points", () => {
  it("rounds an azimuth to the nearest of eight points", () => {
    expect(compassKey(0)).toBe("compassN");
    expect(compassKey(22.4)).toBe("compassN");
    expect(compassKey(22.6)).toBe("compassNE");
    expect(compassKey(90)).toBe("compassE");
    expect(compassKey(180)).toBe("compassS");
    expect(compassKey(250)).toBe("compassW");
    expect(compassKey(337.6)).toBe("compassN");
    expect(compassKey(-45)).toBe("compassNW");
    expect(compassKey(720 + 135)).toBe("compassSE");
  });

  it("gives the matching direction word and the label list", () => {
    expect(directionKey(135)).toBe("dirSE");
    expect(directionKey(270)).toBe("dirW");
    expect(COMPASS_POINTS.map((p) => p.azDeg)).toEqual([0, 45, 90, 135, 180, 225, 270, 315]);
    expect(COMPASS_POINTS.filter((p) => p.main).map((p) => p.key)).toEqual([
      "compassN",
      "compassE",
      "compassS",
      "compassW",
    ]);
  });
});
