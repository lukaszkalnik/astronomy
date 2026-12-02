import type { CommonCatalog } from "./index.ts";

/** Shared strings – English (British spelling; US variants in en-US.ts where needed). */
export default {
  siteName: "Everyday Astronomy Page",
  languageName: "English",
  compassN: "N",
  compassNE: "NE",
  compassE: "E",
  compassSE: "SE",
  compassS: "S",
  compassSW: "SW",
  compassW: "W",
  compassNW: "NW",
  /** Preset places of the place menus (src/pages/shared/location.ts). */
  placeCologne: "Cologne",
  placeGliwice: "Gliwice",
  placeNorthCape: "North Cape",
  placeRome: "Rome",
  placeCairo: "Cairo",
  placeQuito: "Equator (Quito)",
  placeSydney: "Sydney",
  chooseLanguage: "Choose a language",
  notFoundTitle: "Page not found",
  notFoundText: "This address does not exist here – perhaps a typo or an old link.",
  notFoundHome: "Go to the home page",
  navLabel: "Explainers",
  navMoonPath: "Moon path",
  navSunset: "Sunset",
  navOrrery: "Sun, Earth, Moon",
  footerAbout:
    "Simplified models for understanding, not for navigation. Everything is calculated in your browser, with no tracking.",
  footerPrivacy: "Privacy",
  footerSource: "Source code on GitHub",
  shareLink: "Copy link to this view",
  linkCopied: "Link copied – it opens the page with the same settings.",
  linkCopyFailed: "Copying is not possible here – the link is in the address bar at the top.",
} satisfies CommonCatalog;
