import { describe, expect, it } from "vitest";
import { parseSunsetUrl, sunsetSearch } from "./url";

describe("parseSunsetUrl", () => {
  it("reads latitude and day", () => {
    expect(parseSunsetUrl("?lat=51&day=172")).toEqual({ latDeg: 51, eclLonDeg: 90 });
    expect(parseSunsetUrl("?lat=69.7")).toEqual({ latDeg: 69.7 });
    expect(parseSunsetUrl("?day=355")).toEqual({ eclLonDeg: 270 });
  });

  it("ignores malicious, invalid, out-of-range and unknown parameters", () => {
    expect(parseSunsetUrl("?place=<img src=x onerror=alert(1)>&lat=1e999&lon=NaN")).toEqual({});
    expect(parseSunsetUrl("?lat=-10&day=0")).toEqual({});
    expect(parseSunsetUrl("?lat=72.5&day=367")).toEqual({});
    expect(parseSunsetUrl("?lat=NaN&day=17.5")).toEqual({});
    expect(parseSunsetUrl("?lat=Infinity&day=1e2")).toEqual({});
    expect(parseSunsetUrl("")).toEqual({});
    expect(parseSunsetUrl("?view=1.5")).toEqual({});
    expect(parseSunsetUrl("?view=-0.1")).toEqual({});
    expect(parseSunsetUrl("?view=<script>")).toEqual({});
  });

  it("reads the camera of the slope figure (task 0049)", () => {
    expect(parseSunsetUrl("?view=0.5")).toEqual({ view: 0.5 });
    expect(parseSunsetUrl("?view=1")).toEqual({ view: 1 });
  });
});

describe("sunsetSearch", () => {
  it("writes latitude and day", () => {
    expect(sunsetSearch({ latDeg: 51, eclLonDeg: 90 })).toBe("?lat=51&day=171");
    expect(sunsetSearch({ latDeg: 40.7, eclLonDeg: 0 })).toBe("?lat=40.7&day=80");
  });

  it("writes the view only once it was set (task 0049)", () => {
    expect(sunsetSearch({ latDeg: 51, eclLonDeg: 90, view: 0.3, viewSet: false })).toBe(
      "?lat=51&day=171",
    );
    expect(sunsetSearch({ latDeg: 51, eclLonDeg: 90, view: 0.333, viewSet: true })).toBe(
      "?lat=51&day=171&view=0.33",
    );
    const s = { latDeg: 51, eclLonDeg: 90, view: 0.75, viewSet: true };
    expect(parseSunsetUrl(sunsetSearch(s))).toEqual({ latDeg: 51, eclLonDeg: 90, view: 0.75 });
  });

  it("round-trips state → URL → state", () => {
    for (const latDeg of [0, 40.7, 50.9, 51, 59.3, 69.7, 72, 12.5]) {
      for (const eclLonDeg of [0, 90, 180, 270]) {
        const s = { latDeg, eclLonDeg };
        expect(parseSunsetUrl(sunsetSearch(s))).toEqual(s);
      }
    }
    // Other orbit positions come back to within a day (< 1°).
    const back = parseSunsetUrl(sunsetSearch({ latDeg: 33, eclLonDeg: 123.4 }));
    expect(sunsetSearch({ latDeg: 33, eclLonDeg: 123.4 })).toBe("?lat=33&day=205");
    expect(back.latDeg).toBe(33);
    expect(back.eclLonDeg).toBeCloseTo(123.4, 0);
  });
});
