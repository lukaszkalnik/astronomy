import type { SunsetCatalog } from "./index.ts";

/** US English: only the messages that differ from British English (en.ts). */
export default {
  horizonScale: "Image width ≈ {fov}° at the horizon · solar disk {disc}°",
  tiltText1:
    "The Earth’s axis is tilted by <strong>ε = 23.44°</strong> to the plane of its orbit – ε is called the axial tilt – and keeps its direction in space as the Earth goes around the Sun. As a result, the point where the Sun stands directly overhead at noon moves between the tropics over the year. In the sky this is measured by the Sun’s <strong>declination δ</strong>: its angle north (positive) or south of the celestial equator, the Earth’s equator projected onto the sky. It follows that <strong>sin δ = sin ε · sin λ</strong>, where λ is the orbital longitude: the angle the Earth has traveled along its orbit since the March equinox (drag it in the orbit figure above, where it is shown as λ).",
  angleText1:
    "The <strong>crossing angle γ</strong> is the angle between the daily path and the horizon at the sunset point; the close-up in the celestial sphere shows it enlarged. At the equinox the path is at its steepest: exactly <strong>90° − φ</strong>, where φ is the latitude (slider above). Toward the solstices the sunset point slides to the northwest or southwest, and the angle becomes flatter. Where the sunset point lies is given by <strong>A</strong>: the angle along the horizon from the north point, through west, to the sunset point – exactly 90° at the equinox. (The sunset azimuth above is counted from north through east and equals 360° − A.) So:",
  minutesText1:
    "The Sun’s disk measures about <strong>32′ = 0.533°</strong> (32 minutes of arc). A sunset lasts as long as the Sun needs to lose exactly this much height. Here h is the Sun’s height, its angle above the horizon, and t is time; dh/dt says by how many degrees per hour the height falls (the row “Rate of descent dh/dt” above). The Earth turns by 15° per hour, written 15°/h:",
  footer:
    "All values are purely geometric, for the center of the solar disk on a spherical Earth without an atmosphere. In practice a sunset lasts a little longer: refraction near the horizon lifts the image of the Sun by a good 0.5° and stretches the disk vertically. The eccentricity of the orbit and the observer’s height also play a part — but they do not change the order of magnitude.",
} satisfies Partial<SunsetCatalog>;
