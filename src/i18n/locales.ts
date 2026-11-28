/**
 * Supported languages and how the page language and the formatting locale are
 * chosen (task 0014). Pure functions: the browser's `navigator.languages` is
 * passed in.
 */

/** UI languages. German is the source language, English the fallback. */
export const LANGS = ["de", "en", "fr", "pl"] as const;
export type Lang = (typeof LANGS)[number];

/** Language used when no browser language matches (root redirect, x-default). */
export const FALLBACK_LANG: Lang = "en";

/** Formatting locale per language when the browser names no region for it. */
export const DEFAULT_LOCALE: Readonly<Record<Lang, string>> = {
  de: "de-DE",
  en: "en-GB",
  fr: "fr-FR",
  pl: "pl-PL",
};

/** Open Graph locale (`og:locale`, underscore form) per language. */
export const OG_LOCALE: Readonly<Record<Lang, string>> = {
  de: "de_DE",
  en: "en_GB",
  fr: "fr_FR",
  pl: "pl_PL",
};

export function isLang(v: unknown): v is Lang {
  return typeof v === "string" && (LANGS as readonly string[]).includes(v);
}

/** Primary language subtag, lower case: "en-US" → "en". Empty for non-strings. */
function primary(tag: unknown): string {
  return typeof tag === "string" ? (tag.split("-")[0] ?? "").toLowerCase() : "";
}

/** Canonical BCP 47 form ("en-us" → "en-US"), or null if the tag is invalid. */
function canonical(tag: string): string | null {
  try {
    return Intl.getCanonicalLocales(tag)[0] ?? null;
  } catch {
    return null;
  }
}

/** Best page language for the browser's preferred languages (in order); English if none matches. */
export function pickLanguage(preferred: readonly unknown[]): Lang {
  for (const tag of preferred) {
    const lang = primary(tag);
    if (isLang(lang)) return lang;
  }
  return FALLBACK_LANG;
}

/**
 * Locale for dates, times and numbers on a page in `lang`: the first browser
 * language of that language that names a region ("en-US", "de-AT", "fr-CA"),
 * otherwise the language's default ("en-GB" for English).
 */
export function formatLocale(lang: Lang, preferred: readonly unknown[]): string {
  for (const tag of preferred) {
    if (typeof tag !== "string" || primary(tag) !== lang || !tag.includes("-")) continue;
    const c = canonical(tag);
    if (c) return c;
  }
  return DEFAULT_LOCALE[lang];
}
