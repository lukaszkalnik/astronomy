/**
 * Performance watch for the year figure (task 0004): `yearData` evaluates
 * sunMoonPosition ≈ 365 × 49 times plus the full-moon searches and should stay
 * under ~50 ms on a laptop. Run with `npm run bench` (not part of `npm test`).
 *
 * The Vitest module runner adds getter overhead to every imported call, so
 * this reads ≈ 3× slower than the bundled code (task 0004: ≈ 60 ms here vs.
 * ≈ 22 ms for the same loop bundled with rolldown and run in Node 22).
 */

import { test } from "vitest";
import { yearData } from "./data";

test("yearData (one calendar year, uncached)", async ({ bench }) => {
  let latDeg = 50;
  const result = await bench("yearData", () => {
    // A new latitude each run defeats the per-location cache.
    latDeg = latDeg === 50 ? 50.001 : 50;
    yearData(Date.UTC(2026, 5, 1), latDeg, 6.96);
  }).run({ iterations: 20, warmupIterations: 2 });
  console.log(`yearData: mean ${result.latency.mean.toFixed(1)} ms`);
});
