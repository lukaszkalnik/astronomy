/**
 * Message catalogs and `t()` (task 0014). No i18n library: catalogs are plain
 * typed objects, `{name}` placeholders are filled from params, and plural
 * messages pick their form with `Intl.PluralRules`.
 */

/** Plural forms of one message (CLDR categories; Polish uses one/few/many/other). */
export interface PluralMessage {
  readonly zero?: string;
  readonly one?: string;
  readonly two?: string;
  readonly few?: string;
  readonly many?: string;
  readonly other: string;
}

export type Message = string | PluralMessage;

/**
 * Catalog type derived from the German source catalog: same keys, and each
 * message a string or a plural message. Other languages are written as
 * `{ … } satisfies CatalogOf<typeof de>`, so a missing or extra key is a
 * compile error.
 */
export type CatalogOf<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : PluralMessage;
};

/** Keys of a catalog whose message is a plain string / a plural message. */
export type StringKey<C> = { [K in keyof C]: C[K] extends string ? K : never }[keyof C] & string;
export type PluralKey<C> = Exclude<keyof C & string, StringKey<C>>;

export type Params = Readonly<Record<string, string | number>>;

export interface Translate<C> {
  (key: StringKey<C>, params?: Params): string;
  (key: PluralKey<C>, params: Params & { readonly count: number }): string;
}

const PLACEHOLDER = /\{(\w+)\}/g;

/** Fill `{name}` placeholders. Numbers are formatted for `locale`; a missing param throws. */
export function interpolate(msg: string, params: Params, locale: string): string {
  let numberFmt: Intl.NumberFormat | null = null;
  return msg.replace(PLACEHOLDER, (whole, name: string) => {
    if (!Object.hasOwn(params, name)) throw new Error(`Missing param {${name}} in: ${msg}`);
    const v = params[name];
    if (typeof v === "number") {
      numberFmt ??= new Intl.NumberFormat(locale);
      return numberFmt.format(v);
    }
    return v ?? whole;
  });
}

/** The plural form for `count` in `locale`, falling back to `other`. */
export function selectPlural(msg: PluralMessage, count: number, locale: string): string {
  const category = new Intl.PluralRules(locale).select(count);
  return msg[category] ?? msg.other;
}

/** A `t()` bound to one catalog and locale. Unknown keys throw (they cannot pass the type check). */
export function createTranslate<C extends Readonly<Record<string, Message>>>(
  catalog: C,
  locale: string,
): Translate<C> {
  return (key: string, params: Params = {}): string => {
    const msg: Message | undefined = Object.hasOwn(catalog, key) ? catalog[key] : undefined;
    if (msg === undefined) throw new Error(`Unknown message key: ${key}`);
    if (typeof msg === "string") return interpolate(msg, params, locale);
    const count = params["count"];
    if (typeof count !== "number") throw new Error(`Plural message ${key} needs a numeric count`);
    return interpolate(selectPlural(msg, count, locale), params, locale);
  };
}

/** Every text of a message: the string itself, or each defined plural form. */
export function messageTexts(msg: Message): string[] {
  if (typeof msg === "string") return [msg];
  return [msg.zero, msg.one, msg.two, msg.few, msg.many, msg.other].filter(
    (s): s is string => s !== undefined,
  );
}
