import type { SunsetCatalog } from "./index.ts";

/** US English: only the messages that differ from British English (en.ts). */
export default {
  horizonScale: "Image width ≈ {fov}° at the horizon · solar disk {disc}°",
  tiltText1:
    "The Earth’s axis is tilted by <strong>ε = 23.44°</strong> to the plane of its orbit and keeps its direction in space as the Earth goes around the Sun. As a result, the point where the Sun stands directly overhead moves between the tropics over the year: <strong>sin δ = sin ε · sin λ</strong>, where λ is the orbital longitude measured from the March equinox.",
  angleText1:
    "At the equinox the path is at its steepest: exactly <strong>90° − φ</strong>. Toward the solstices the sunset point slides to the northwest or southwest, and the angle becomes flatter:",
  minutesText1:
    "The Sun’s disk measures about <strong>32′ = 0.533°</strong>. A sunset lasts as long as the Sun needs to lose exactly this much height:",
  footer:
    "All values are purely geometric, for the center of the solar disk on a spherical Earth without an atmosphere. In practice a sunset lasts a little longer: refraction near the horizon lifts the image of the Sun by a good 0.5° and stretches the disk vertically. The eccentricity of the orbit and the observer’s height also play a part — but they do not change the order of magnitude.",
} satisfies Partial<SunsetCatalog>;
