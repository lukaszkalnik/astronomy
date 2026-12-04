import type { SunsetCatalog } from "./index.ts";

/** US English: only the messages that differ from British English (en.ts). */
export default {
  horizonScale: "Image width ≈ {fov}° at the horizon · solar disk {disc}°",
  // Structured explanations (task 0035)
  defOrbitLon:
    "The angle the Earth has traveled along its orbit since the March equinox (drag it in the orbit figure above).",
  minutesText1:
    "The Sun’s disk measures about <strong>32′ = 0.533°</strong> (32 minutes of arc). A sunset lasts as long as the Sun needs to lose exactly this much height.",
  accuracyText:
    "All values are purely geometric: for the center of the solar disk, on a spherical Earth without an atmosphere. In practice a sunset lasts a little longer, because of:",
  accuracyRefraction:
    "<strong>Refraction</strong>, the bending of light in the air: it lifts the image of the Sun near the horizon by a good 0.5° and stretches the disk vertically.",
  defHorizon: "The flat disk in the middle: the plane that touches the Earth where you stand.",
  // One slope, two paths (task 0049)
  viewFly: "Flying in to you at the center",
  stageFlyItem:
    "<strong>Flying in:</strong> the camera moves to you at the center. The planes of the daily paths show up as faint disks, their fall line dashed.",
} satisfies Partial<SunsetCatalog>;
