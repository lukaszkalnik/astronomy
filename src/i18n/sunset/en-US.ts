import type { SunsetCatalog } from "./index.ts";

/** US English: only the messages that differ from British English (en.ts). */
export default {
  horizonScale: "Image width ≈ {fov}° at the horizon · solar disk {disc}°",
  earthFigAria:
    "The Earth at the June solstice, seen from the side: the axis is tilted by ε = 23.44° toward the Sun, and sunlight strikes the Tropic of Cancer vertically.",
  earthFigCaption:
    "The Earth around June 21, seen from the side; the right half is in night. Because the axis is tilted by ε, the Sun stands directly overhead at noon on the Tropic of Cancer, and around December 21 on the Tropic of Capricorn. That is why the tropics lie at 23.44° latitude. North of the Arctic Circle (66.56° = 90° − 23.44°) the Sun does not set at all on this day.",
  // Structured explanations (task 0035)
  proseHeading: "The math behind it",
  tiltText1:
    "The Earth’s axis is tilted against the plane of its orbit and keeps its direction in space as the Earth goes around the Sun. As a result, the point where the Sun stands directly overhead at noon moves back and forth between the tropics over the year.",
  defOrbitLon:
    "The angle the Earth has traveled along its orbit since the March equinox (drag it in the orbit figure above).",
  tiltEquinoxItem:
    "<strong>Equinoxes</strong> (around March 20 and September 23): δ = 0, and day and night are equally long everywhere. The matching points of the Earth’s orbit are called the March and September equinox points.",
  tiltSolsticeItem:
    "<strong>Solstices</strong> (around June 21 and December 21): δ = ±23.44°, the longest and the shortest day.",
  angleText1:
    "The <strong>crossing angle γ</strong> is the angle between the daily path and the horizon at the sunset point; the close-up in the celestial sphere shows it enlarged. At the equinox the path is at its steepest, exactly 90° − φ. Toward the solstices the sunset point slides to the northwest or southwest, and the angle becomes flatter.",
  minutesText1:
    "The Sun’s disk measures about <strong>32′ = 0.533°</strong> (32 minutes of arc). A sunset lasts as long as the Sun needs to lose exactly this much height.",
  accuracyText:
    "All values are purely geometric: for the center of the solar disk, on a spherical Earth without an atmosphere. In practice a sunset lasts a little longer, because of:",
  accuracyRefraction:
    "<strong>Refraction</strong>, the bending of light in the air: it lifts the image of the Sun near the horizon by a good 0.5° and stretches the disk vertically.",
  defHorizon: "The flat disk in the middle: the plane that touches the Earth where you stand.",
  faceText2:
    "The “Face the sunset point” button turns the view until you look from the center of the sphere straight at the sunset point – just as you do when you stand and watch the Sun go down. Then the square is a square again, and the angle on screen is exactly γ.",
  frameEarthItem:
    "<strong>Fixed in the picture: Earth</strong> – the Earth stands still, and the sunlight goes around it once a day. This is how we experience it on the ground.",
  frameSunItem:
    "<strong>Fixed in the picture: Sun</strong> – the sunlight always comes in from the left, and the Earth turns once a day about its axis, which leans toward the Sun or away from it depending on the season. Your place rides along on its circle of latitude, with its horizon and small celestial sphere. Dragging up or down tilts the picture about the direction of the sun’s rays.",
} satisfies Partial<SunsetCatalog>;
