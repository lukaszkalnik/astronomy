import type { CommonCatalog } from "./index.ts";

/** Shared strings – Polish (compass: Pn = północ, W = wschód, Pd = południe, Z = zachód). */
export default {
  siteName: "Astronomia na co dzień",
  languageName: "Polski",
  compassN: "Pn",
  compassNE: "PnW",
  compassE: "W",
  compassSE: "PdW",
  compassS: "Pd",
  compassSW: "PdZ",
  compassW: "Z",
  compassNW: "PnZ",
  /** Preset places of the place menus (src/pages/shared/location.ts). */
  placeCologne: "Kolonia",
  placeGliwice: "Gliwice",
  placeNorthCape: "Przylądek Północny",
  placeRome: "Rzym",
  placeCairo: "Kair",
  placeQuito: "Równik (Quito)",
  placeSydney: "Sydney",
  chooseLanguage: "Wybierz język",
  notFoundTitle: "Nie znaleziono strony",
  notFoundText: "Pod tym adresem nic nie ma – może to literówka albo stary link.",
  notFoundHome: "Do strony głównej",
  navLabel: "Objaśnienia",
  navMoonPath: "Droga Księżyca",
  navSunset: "Zachód słońca",
  navOrrery: "Słońce, Ziemia, Księżyc",
  footerAbout:
    "Uproszczone modele do zrozumienia, nie do nawigacji. Wszystko jest liczone w twojej przeglądarce, bez śledzenia.",
  footerPrivacy: "Prywatność",
  footerSource: "Kod źródłowy na GitHubie",
  shareLink: "Kopiuj link do tego widoku",
  linkCopied: "Link skopiowany – otwiera stronę z tymi samymi ustawieniami.",
  linkCopyFailed: "Nie można tu skopiować – link jest na górze, w pasku adresu.",
} satisfies CommonCatalog;
