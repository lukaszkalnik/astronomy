import type { CommonCatalog } from "./index.ts";

/** Shared strings – French. */
export default {
  siteName: "L’astronomie au quotidien",
  languageName: "Français",
  compassN: "N",
  compassNE: "NE",
  compassE: "E",
  compassSE: "SE",
  compassS: "S",
  compassSW: "SO",
  compassW: "O",
  compassNW: "NO",
  /** Preset places of the place menus (src/pages/shared/location.ts). */
  placeCologne: "Cologne",
  placeGliwice: "Gliwice",
  placeNorthCape: "Cap Nord",
  placeRome: "Rome",
  placeCairo: "Le Caire",
  placeQuito: "Équateur (Quito)",
  placeSydney: "Sydney",
  chooseLanguage: "Choisir la langue",
  notFoundTitle: "Page introuvable",
  notFoundText: "Cette adresse n’existe pas ici – peut-être une faute de frappe ou un ancien lien.",
  notFoundHome: "Aller à l’accueil",
  navLabel: "Explications",
  navMoonPath: "Course de la Lune",
  navSunset: "Coucher de soleil",
  navOrrery: "Soleil, Terre, Lune",
  footerAbout:
    "Des modèles simplifiés pour comprendre, pas pour naviguer. Tout est calculé dans votre navigateur, sans pistage.",
  footerPrivacy: "Confidentialité",
  footerSource: "Code source sur GitHub",
  shareLink: "Copier le lien vers cette vue",
  linkCopied: "Lien copié – il ouvre la page avec les mêmes réglages.",
  linkCopyFailed: "Copie impossible ici – le lien se trouve en haut, dans la barre d’adresse.",
} satisfies CommonCatalog;
