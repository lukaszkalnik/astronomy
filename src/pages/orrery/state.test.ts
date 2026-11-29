import { describe, expect, it } from "vitest";
import {
  advance,
  createState,
  DEFAULT_SPEED,
  MAX_FRAME_MS,
  SIDEREAL_DAY_MS,
  spinAngleRad,
} from "./state";

const T0 = Date.UTC(2026, 5, 21, 12);

describe("createState", () => {
  it("starts now, playing unless reduced motion is preferred", () => {
    expect(createState(T0, false)).toMatchObject({ tMs: T0, playing: true, speed: DEFAULT_SPEED });
    expect(createState(T0, true).playing).toBe(false);
  });
});

describe("advance", () => {
  it("moves simulated time by real time × speed", () => {
    const st = advance(createState(T0, false), 16);
    expect(st.tMs).toBe(T0 + 16 * DEFAULT_SPEED);
  });

  it("clamps long frame gaps", () => {
    expect(advance(createState(T0, false), 5000).tMs).toBe(T0 + MAX_FRAME_MS * DEFAULT_SPEED);
  });

  it("does nothing while paused or for non-positive / invalid steps", () => {
    const paused = createState(T0, true);
    expect(advance(paused, 16)).toBe(paused);
    const playing = createState(T0, false);
    for (const dt of [0, -5, Number.NaN]) expect(advance(playing, dt)).toBe(playing);
  });
});

describe("spinAngleRad", () => {
  it("turns once per sidereal day and stays in [0, 2π)", () => {
    expect(spinAngleRad(0)).toBe(0);
    expect(spinAngleRad(SIDEREAL_DAY_MS / 4)).toBeCloseTo(Math.PI / 2, 12);
    expect(spinAngleRad(SIDEREAL_DAY_MS * 3 + SIDEREAL_DAY_MS / 2)).toBeCloseTo(Math.PI, 9);
    const neg = spinAngleRad(-SIDEREAL_DAY_MS / 4);
    expect(neg).toBeCloseTo((3 * Math.PI) / 2, 12);
  });

  it("is one hour of rotation (15.04°) per second at the default speed", () => {
    const deg = (spinAngleRad(1000 * DEFAULT_SPEED) * 180) / Math.PI;
    expect(deg).toBeCloseTo(15.04, 2);
  });
});
