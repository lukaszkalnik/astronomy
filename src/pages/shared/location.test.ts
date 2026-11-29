import { describe, expect, it } from "vitest";
import {
  CUSTOM_PLACE_VALUE,
  DEFAULT_LOCATION,
  locationParams,
  parseLocationParams,
  parseStoredLocation,
  placeFromMenu,
  placeMenuValue,
  PLACES,
  presetAt,
  serializeLocation,
} from "./location";

describe("parseStoredLocation (localStorage 'site.location')", () => {
  it("reads a value written by saveLocation", () => {
    expect(parseStoredLocation('{"lat":71.17,"lon":25.78}')).toEqual({
      latDeg: 71.17,
      lonDeg: 25.78,
    });
    expect(parseStoredLocation('{"lat":-33.5,"lon":151.21}')).toEqual({
      latDeg: -33.5,
      lonDeg: 151.21,
    });
  });

  it("accepts the range limits", () => {
    expect(parseStoredLocation('{"lat":-90,"lon":180}')).toEqual({ latDeg: -90, lonDeg: 180 });
    expect(parseStoredLocation('{"lat":90,"lon":-180}')).toEqual({ latDeg: 90, lonDeg: -180 });
  });

  it("round-trips with serializeLocation", () => {
    const loc = { latDeg: 12.5, lonDeg: -3.25 };
    expect(parseStoredLocation(serializeLocation(loc))).toEqual(loc);
    expect(serializeLocation(loc)).toBe('{"lat":12.5,"lon":-3.25}');
  });

  it.each([
    ["missing", null],
    ["out-of-range lat", '{"lat":91,"lon":0}'],
    ["out-of-range lon", '{"lat":0,"lon":-180.5}'],
    ["numeric strings", '{"lat":"50","lon":"7"}'],
    ["non-numeric", '{"lat":"abc","lon":true}'],
    ["missing lon", '{"lat":50}'],
    ["null fields", '{"lat":null,"lon":null}'],
    ["huge exponent", '{"lat":1e400,"lon":0}'],
    ["malformed JSON", '{"lat":50,'],
    ["JSON null", "null"],
    ["JSON number", "42"],
    ["JSON array", "[50,7]"],
    ["markup", '{"lat":"<img src=x onerror=alert(1)>","lon":0}'],
  ])("falls back to the default for %s", (_, raw) => {
    expect(parseStoredLocation(raw)).toEqual(DEFAULT_LOCATION);
  });

  it("returns a fresh object each time", () => {
    expect(parseStoredLocation(null)).not.toBe(parseStoredLocation(null));
  });
});

describe("place menu", () => {
  it("maps presets to their index and anything else to the custom entry", () => {
    expect(placeMenuValue({ latDeg: 50.94, lonDeg: 6.96 })).toBe("0");
    expect(placeMenuValue({ latDeg: -33.87, lonDeg: 151.21 })).toBe(String(PLACES.length - 1));
    expect(placeMenuValue({ latDeg: 50, lonDeg: 6.96 })).toBe(CUSTOM_PLACE_VALUE);
    expect(presetAt(DEFAULT_LOCATION)?.slug).toBe("cologne");
  });

  it("reads only valid menu values", () => {
    expect(placeFromMenu("2")?.slug).toBe("north-cape");
    for (const bad of [CUSTOM_PLACE_VALUE, "99", "-1", "1.5", "", " 1", null, 3]) {
      expect(placeFromMenu(bad)).toBeNull();
    }
  });
});

describe("location URL parameters", () => {
  it("reads a place slug, coordinates, and lets coordinates win", () => {
    expect(parseLocationParams(new URLSearchParams("place=quito"))).toEqual({
      latDeg: -0.18,
      lonDeg: -78.47,
    });
    expect(parseLocationParams(new URLSearchParams("place=rome&lat=45"))).toEqual({
      latDeg: 45,
      lonDeg: 12.5,
    });
    expect(parseLocationParams(new URLSearchParams("lon=-10"))).toEqual({ lonDeg: -10 });
  });

  it("ignores malicious and out-of-range values", () => {
    expect(
      parseLocationParams(new URLSearchParams("place=<img src=x onerror=alert(1)>&lat=91&lon=NaN")),
    ).toEqual({});
  });

  it("writes a slug for presets, coordinates otherwise, and round-trips", () => {
    expect(locationParams({ latDeg: 71.17, lonDeg: 25.78 })).toEqual([["place", "north-cape"]]);
    const custom = { latDeg: -12.34, lonDeg: 98.76 };
    expect(locationParams(custom)).toEqual([
      ["lat", "-12.34"],
      ["lon", "98.76"],
    ]);
    expect(parseLocationParams(new URLSearchParams(locationParams(custom)))).toEqual(custom);
  });
});
