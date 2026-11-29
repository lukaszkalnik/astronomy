import type { OrreryCatalog } from "./index.ts";

/** 3D model of Sun, Earth and Moon (orrery) – English (British spelling). */
export default {
  title: "Sun, Earth and Moon in 3D",
  ogTitle: "Sun, Earth and Moon as a 3D model",
  description:
    "A 3D model of the Sun, the Earth and the Moon, still being built: so far it shows a spinning test sphere.",

  eyebrow: "3D model · work in progress",
  heading: "Sun, Earth and Moon in 3D",
  standfirst:
    "This will become a model you can zoom from outer space down to the Earth’s surface. For now it only shows a test sphere.",

  figureHeading: "Test picture",
  sceneAriaSpinning:
    "Test picture of the 3D model: a sphere lit from the left, with lines of longitude and latitude, turning about its tilted axis.",
  sceneAriaPaused:
    "Test picture of the 3D model: a sphere lit from the left, with lines of longitude and latitude and a tilted axis; the rotation is paused.",
  spinPause: "Pause rotation",
  spinPlay: "Resume rotation",
  noWebgl:
    "Your browser cannot show 3D graphics (WebGL) here. Hardware acceleration may be switched off – the model should appear in another browser or on another device.",

  statusHeading: "What is still to come",
  statusText: "This explainer is being built. Next up:",
  statusSpace: "The Sun, the Earth and the Moon at their real positions, with their orbits.",
  statusCamera: "Turning, tilting and zooming with the mouse, a finger or the keyboard.",
  statusSurface: "The view into the sky from a place on the Earth.",
} satisfies OrreryCatalog;
