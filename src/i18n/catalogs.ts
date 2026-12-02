/**
 * All catalogs of all languages, statically imported. For the build-time HTML
 * generator and the tests only – pages load their catalogs lazily through the
 * loaders in each namespace's index.ts, so they never bundle other languages.
 */
import commonDe from "./common/de.ts";
import commonEn from "./common/en.ts";
import commonFr from "./common/fr.ts";
import commonPl from "./common/pl.ts";
import type { Lang } from "./locales.ts";
import orreryDe from "./orrery/de.ts";
import orreryEn from "./orrery/en.ts";
import orreryFr from "./orrery/fr.ts";
import orreryPl from "./orrery/pl.ts";
import moonPathDe from "./moonPath/de.ts";
import moonPathEn from "./moonPath/en.ts";
import moonPathEnUs from "./moonPath/en-US.ts";
import moonPathFr from "./moonPath/fr.ts";
import moonPathPl from "./moonPath/pl.ts";
import privacyDe from "./privacy/de.ts";
import privacyEn from "./privacy/en.ts";
import privacyFr from "./privacy/fr.ts";
import privacyPl from "./privacy/pl.ts";
import sunsetDe from "./sunset/de.ts";
import sunsetEn from "./sunset/en.ts";
import sunsetEnUs from "./sunset/en-US.ts";
import sunsetFr from "./sunset/fr.ts";
import sunsetPl from "./sunset/pl.ts";
import type { Message } from "./translate.ts";

export const NAMESPACES = ["common", "moonPath", "sunset", "orrery", "privacy"] as const;
export type Namespace = (typeof NAMESPACES)[number];

export type AnyCatalog = Readonly<Record<string, Message>>;

export const CATALOGS: Readonly<Record<Lang, Readonly<Record<Namespace, AnyCatalog>>>> = {
  de: {
    common: commonDe,
    moonPath: moonPathDe,
    sunset: sunsetDe,
    orrery: orreryDe,
    privacy: privacyDe,
  },
  en: {
    common: commonEn,
    moonPath: moonPathEn,
    sunset: sunsetEn,
    orrery: orreryEn,
    privacy: privacyEn,
  },
  fr: {
    common: commonFr,
    moonPath: moonPathFr,
    sunset: sunsetFr,
    orrery: orreryFr,
    privacy: privacyFr,
  },
  pl: {
    common: commonPl,
    moonPath: moonPathPl,
    sunset: sunsetPl,
    orrery: orreryPl,
    privacy: privacyPl,
  },
};

/** US-English overrides (partial), applied on top of `en` when the formatting locale is en-US. */
export const EN_US_OVERRIDES: Readonly<Partial<Record<Namespace, AnyCatalog>>> = {
  moonPath: moonPathEnUs,
  sunset: sunsetEnUs,
};

export function isNamespace(v: string): v is Namespace {
  return (NAMESPACES as readonly string[]).includes(v);
}

/**
 * Plain-string message for a namespaced key ("moonPath.heading"). Throws for an
 * unknown key or a plural message, so a typo in a template fails the build.
 */
export function lookupMessage(lang: Lang, key: string): string {
  const [ns, name, ...rest] = key.split(".");
  if (!ns || !name || rest.length || !isNamespace(ns)) throw new Error(`Bad message key: ${key}`);
  const catalog = CATALOGS[lang][ns];
  const msg = Object.hasOwn(catalog, name) ? catalog[name] : undefined;
  if (msg === undefined) throw new Error(`Unknown message key: ${key} (${lang})`);
  if (typeof msg !== "string") throw new Error(`Plural message ${key} cannot be used in HTML`);
  return msg;
}
