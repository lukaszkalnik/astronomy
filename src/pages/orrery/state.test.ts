import { describe, expect, it } from "vitest";
import { MS_PER_DAY } from "../../lib/astro";
import { DEFAULT_LOCATION } from "../shared/location";
import { MAX_DISTANCE_AU, SYSTEM_VIEW } from "./camera";
import { orbitView, SURFACE_FOV_MIN_DEG } from "./view";
import {
  advance,
  clampTime,
  createState,
  DEFAULT_SPEED,
  MAX_FRAME_MS,
  MAX_T_MS,
  MIN_T_MS,
  parseSpeed,
  SPEED_KEYS,
  SPEEDS,
} from "./state";

const T0 = Date.UTC(2026, 5, 21, 12);

describe("createState", () => {
  it("starts at the given time, playing unless reduced motion is preferred", () => {
    expect(createState(T0, false)).toMatchObject({ tMs: T0, playing: true, speed: DEFAULT_SPEED });
    expect(createState(T0, true).playing).toBe(false);
  });

  it("keeps the time within the model's range", () => {
    expect(createState(Date.UTC(1800, 0, 1), false).tMs).toBe(MIN_T_MS);
    expect(createState(Date.UTC(2200, 0, 1), false).tMs).toBe(MAX_T_MS);
  });
});

describe("advance", () => {
  it("moves simulated time by real time × speed", () => {
    const st = advance(createState(T0, false), 16);
    expect(st.tMs).toBe(T0 + 16 * SPEEDS[DEFAULT_SPEED]);
  });

  it("runs one day per second at the default speed", () => {
    let st = createState(T0, false);
    for (let i = 0; i < 10; i++) st = advance(st, 100);
    expect(st.tMs - T0).toBeCloseTo(MS_PER_DAY, 6);
  });

  it("clamps long frame gaps", () => {
    expect(advance(createState(T0, false), 5000).tMs).toBe(
      T0 + MAX_FRAME_MS * SPEEDS[DEFAULT_SPEED],
    );
  });

  it("does nothing while paused or for non-positive / invalid steps", () => {
    const paused = createState(T0, true);
    expect(advance(paused, 16)).toBe(paused);
    const playing = createState(T0, false);
    for (const dt of [0, -5, Number.NaN]) expect(advance(playing, dt)).toBe(playing);
  });

  it("stops at the end of the time range", () => {
    const st = advance({ ...createState(MAX_T_MS - 1000, false), speed: "month" }, 100);
    expect(st.tMs).toBe(MAX_T_MS);
    expect(st.playing).toBe(false);
  });
});

describe("speeds", () => {
  it("are ordered from slow to fast", () => {
    const values = SPEED_KEYS.map((k) => SPEEDS[k]);
    expect(values).toEqual([...values].sort((a, b) => a - b));
    expect(SPEEDS.realTime).toBe(1);
    expect(SPEEDS.hour).toBe(3600);
  });

  it("parses only known keys", () => {
    expect(parseSpeed("week")).toBe("week");
    for (const bad of ["", "fast", "constructor", 3, null, undefined]) {
      expect(parseSpeed(bad)).toBeNull();
    }
  });
});

describe("clampTime", () => {
  it("limits to 1900–2100 and maps NaN to the start", () => {
    expect(clampTime(T0)).toBe(T0);
    expect(clampTime(Number.NaN)).toBe(MIN_T_MS);
    expect(clampTime(Number.POSITIVE_INFINITY)).toBe(MAX_T_MS);
  });
});

describe("createState view, place and sky size", () => {
  it("starts with the whole-system view, or a given view within the limits", () => {
    const st = createState(T0, false);
    expect(st.view.orbit).toEqual(SYSTEM_VIEW);
    expect(st.view.descent).toBe(0);
    const v = createState(T0, false, {
      view: orbitView({ distance: 99, azimuthDeg: 190, elevationDeg: 0 }),
    }).view;
    expect(v.orbit).toEqual({ distance: MAX_DISTANCE_AU, azimuthDeg: -170, elevationDeg: 0 });
    const s = createState(T0, false, {
      view: { orbit: SYSTEM_VIEW, descent: 3, look: { lookAzDeg: 400, lookAltDeg: 0, fovDeg: 1 } },
    }).view;
    expect(s.descent).toBe(1);
    expect(s.look).toEqual({ lookAzDeg: 40, lookAltDeg: 0, fovDeg: SURFACE_FOV_MIN_DEG });
  });

  it("starts in Cologne with true sizes unless told otherwise", () => {
    expect(createState(T0, false).location).toEqual(DEFAULT_LOCATION);
    expect(createState(T0, false).enlargeSky).toBe(false);
    const st = createState(T0, false, { location: { latDeg: -33, lonDeg: 18 }, enlargeSky: true });
    expect(st.location).toEqual({ latDeg: -33, lonDeg: 18 });
    expect(st.enlargeSky).toBe(true);
  });
});
