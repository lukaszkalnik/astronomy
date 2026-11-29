/**
 * Lines of latitude and longitude on a sphere, as line-segment endpoints for
 * a three.js `LineSegments` (pure, no three.js import; task 0025).
 * Sphere frame: y is the axis (north pole at +y), as three.js spheres are built.
 */
import { RAD_PER_DEG } from "../../../lib/astro";

/**
 * Flat [x, y, z, x, y, z, …] list of segment endpoints: latitude circles
 * every `stepDeg` (equator included, poles left out) and `360 / stepDeg`
 * meridians, each curve split into `segments` straight pieces per full circle.
 */
export function sphereGridPositions(radius: number, stepDeg: number, segments: number): number[] {
  const out: number[] = [];
  const point = (latDeg: number, lonDeg: number): [number, number, number] => {
    const lat = latDeg * RAD_PER_DEG;
    const lon = lonDeg * RAD_PER_DEG;
    return [
      radius * Math.cos(lat) * Math.cos(lon),
      radius * Math.sin(lat),
      -radius * Math.cos(lat) * Math.sin(lon),
    ];
  };
  const dLon = 360 / segments;
  for (let lat = -90 + stepDeg; lat < 90; lat += stepDeg) {
    for (let i = 0; i < segments; i++)
      out.push(...point(lat, i * dLon), ...point(lat, (i + 1) * dLon));
  }
  const half = Math.max(1, Math.round(segments / 2));
  const dLat = 180 / half;
  for (let lon = 0; lon < 360; lon += stepDeg) {
    for (let i = 0; i < half; i++) {
      out.push(...point(-90 + i * dLat, lon), ...point(-90 + (i + 1) * dLat, lon));
    }
  }
  return out;
}
