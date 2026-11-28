/**
 * Runtime i18n of a page (task 0014): reads the page language from
 * `<html lang>` (set at build time), picks the formatting locale from the
 * browser languages, loads the page's catalogs and returns `t()` and the
 * formatters. On en-US it also swaps the build-time British spellings.
 */
import { createFormatter, type Formatter } from "../lib/format";
import { commonLoaders, type CommonCatalog } from "./common";
import { applyMessages } from "./dom";
import type { CatalogLoaders } from "./loaders";
import { FALLBACK_LANG, formatLocale, isLang, type Lang } from "./locales";
import { createTranslate, type Translate } from "./translate";

export interface PageI18n<C> {
  /** Page language (from `<html lang>`). */
  lang: Lang;
  /** Formatting locale, e.g. "en-US" on an English page in a US browser. */
  locale: string;
  t: Translate<CommonCatalog & C>;
  fmt: Formatter;
}

/** The page language from `<html lang>`; anything unexpected gives the fallback. */
export function pageLang(doc: Document = document): Lang {
  const lang: unknown = doc.documentElement.lang;
  return isLang(lang) ? lang : FALLBACK_LANG;
}

/** Whether the page shows US spelling (English page, en-US formatting locale). */
export function usesUsSpelling(lang: Lang, locale: string): boolean {
  return lang === "en" && locale === "en-US";
}

export async function initPageI18n<C extends object>(
  namespace: string,
  loaders: CatalogLoaders<C>,
): Promise<PageI18n<C>> {
  const lang = pageLang();
  const locale = formatLocale(lang, navigator.languages);
  const us = usesUsSpelling(lang, locale);
  const [common, page, commonUs, pageUs] = await Promise.all([
    commonLoaders[lang](),
    loaders[lang](),
    us ? commonLoaders["en-US"]?.() : undefined,
    us ? loaders["en-US"]?.() : undefined,
  ]);
  const overrides: Record<string, Partial<object> | undefined> = {
    common: commonUs?.default,
    [namespace]: pageUs?.default,
  };
  if (us) {
    applyMessages(document, (key) => {
      const [ns = "", name = ""] = key.split(".");
      const msg: unknown = (overrides[ns] as Record<string, unknown> | undefined)?.[name];
      return typeof msg === "string" ? msg : undefined;
    });
  }
  const catalog = {
    ...common.default,
    ...commonUs?.default,
    ...page.default,
    ...pageUs?.default,
  } as CommonCatalog & C;
  return { lang, locale, t: createTranslate(catalog, locale), fmt: createFormatter(locale) };
}
