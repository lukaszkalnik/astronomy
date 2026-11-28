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
    "All values are purely geometric, for the center of the solar disk on a spherical Earth without an atmosphere. In practice a sunset lasts a little longer: refraction – the bending of light in the air – lifts the image of the Sun near the horizon by a good 0.5° and stretches the disk vertically. The eccentricity of the orbit (the Earth’s orbit is not an exact circle but a slight ellipse) and the observer’s height also play a part – but they do not change the order of magnitude.",
  sphereCaption:
    "The celestial sphere is the imaginary sphere around you on which we see the Sun and the stars; the flat disk in the middle is your horizon. The celestial axis is the Earth’s axis extended into the sky – the whole sky seems to turn around it once a day. Turquoise: the Sun’s daily path at the equinox. It lies exactly on the celestial equator, the Earth’s equator extended into the sky. Pink: the daily path on the selected day. The box at the bottom right shows the angle γ at which the path crosses the horizon, without distortion.",
  earthFigAria:
    "The Earth at the June solstice, seen from the side: the axis is tilted by ε = 23.44° toward the Sun, and sunlight strikes the Tropic of Cancer vertically.",
  earthFigCaption:
    "The Earth around June 21, seen from the side; the right half is in night. Because the axis is tilted by ε, the Sun stands directly overhead at noon on the Tropic of Cancer, and around December 21 on the Tropic of Capricorn. That is why the tropics lie at 23.44° latitude. North of the Arctic Circle (66.56° = 90° − 23.44°) the Sun does not set at all on this day.",
  tiltText2:
    "In the sky, δ shifts the daily path north or south, parallel to itself. At the equinoxes (around March 20 and September 23; the matching points of the Earth’s orbit are called the March and September equinox points) δ = 0, and day and night are equally long everywhere. At the solstices (around June 21 and December 21) δ reaches ±23.44° – the longest and the shortest day. The path remains a circle around the celestial axis – but it meets the horizon at a different place, and therefore at a different angle.",
} satisfies Partial<SunsetCatalog>;
