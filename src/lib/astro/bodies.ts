/** Sizes of the Sun, Earth and Moon and the astronomical unit, in km. */

/** Astronomical unit (IAU 2012 Resolution B2, exact). */
export const AU_KM = 149_597_870.7;

/**
 * Equatorial radius of the Earth (WGS 84 / IERS 2010). Also the unit of
 * `moonEcliptic().distEarthRadii` (Schlyter's a = 60.2666 Earth radii ≈ 384 400 km).
 * The model treats the Earth as a sphere of this radius.
 */
export const EARTH_RADIUS_KM = 6378.137;

/** Nominal solar radius (IAU 2015 Resolution B3). */
export const SUN_RADIUS_KM = 695_700;

/** Mean radius of the Moon (IAU Working Group on Cartographic Coordinates and Rotational Elements, 2015). */
export const MOON_RADIUS_KM = 1737.4;
