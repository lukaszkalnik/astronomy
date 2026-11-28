/**
 * Build-time HTML generation (task 0014): fills a page template with the
 * messages of one language. Pure string processing, no DOM and no file
 * access (the Vite plugin in build/i18nPages.ts reads and writes the files).
 *
 * Template syntax:
 * - `<h1 data-i18n="ns.key"></h1>` – the (empty) element gets the message as
 *   content; `<strong>`/`<em>` in the message become elements, everything else
 *   is escaped.
 * - `data-i18n-ATTR="ns.key"` – sets attribute ATTR (e.g. `aria-label`,
 *   `content`) to the message, as plain text.
 * - `{{name}}` – a page variable (`lang`, `url`, …); `{{{name}}}` inserts a
 *   variable as raw HTML (only for generator-made markup like `alternates`).
 * - `<!-- each-lang -->…<!-- /each-lang -->` – repeated once per language,
 *   with that language's messages and `{{lang}}`.
 * The markers stay in the output, so the runtime can swap messages
 * (US spelling) without knowing the template.
 */
import { parseRich, plainText } from "./rich.ts";

export interface TemplateLang<L extends string> {
  lang: L;
  /** Message for a namespaced key; throws for unknown keys. */
  message: (key: string) => string;
  /** Page variables for `{{name}}`. */
  vars: Readonly<Record<string, string>>;
}

export function escapeHtml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Message as HTML: escaped text, with the allow-listed `<strong>`/`<em>` kept. */
export function richToHtml(msg: string): string {
  return parseRich(msg)
    .map((p) => (p.tag ? `<${p.tag}>${escapeHtml(p.text)}</${p.tag}>` : escapeHtml(p.text)))
    .join("");
}

const EACH_LANG = /<!-- each-lang -->([\s\S]*?)<!-- \/each-lang -->/g;
/** An element with `data-i18n` and empty content (the closing tag follows the start tag). */
const TEXT_ELEMENT = /<([a-z][a-z0-9]*)\b([^>]*\sdata-i18n="([^"]+)"[^>]*)>\s*<\/\1\s*>/g;
/** A start tag (attributes may span lines). */
const START_TAG = /<[a-z][a-z0-9]*\b[^>]*>/g;
const ATTR_MARKER = /\sdata-i18n-([a-z][a-z-]*)="([^"]+)"/g;
const VAR = /\{\{(\{?)(\w+)\}?\}\}/g;

function fill<L extends string>(html: string, ctx: TemplateLang<L>): string {
  const markers = html.match(/\sdata-i18n="/g)?.length ?? 0;
  if (markers !== (html.match(TEXT_ELEMENT)?.length ?? 0)) {
    throw new Error("An element with data-i18n must be empty in the template");
  }
  let out = html.replace(TEXT_ELEMENT, (_whole, tag: string, attrs: string, key: string) => {
    return `<${tag}${attrs}>${richToHtml(ctx.message(key))}</${tag}>`;
  });
  out = out.replace(START_TAG, (tag) =>
    tag.replace(ATTR_MARKER, (marker, attr: string, key: string) => {
      if (new RegExp(`\\s${attr}=`).test(tag)) {
        throw new Error(`Attribute ${attr} is set twice (data-i18n-${attr}): ${tag}`);
      }
      return ` ${attr}="${escapeHtml(plainText(ctx.message(key)))}"${marker}`;
    }),
  );
  return out.replace(VAR, (_whole, raw: string, name: string) => {
    const v = ctx.vars[name];
    if (v === undefined) throw new Error(`Unknown template variable {{${name}}}`);
    return raw ? v : escapeHtml(v);
  });
}

/**
 * Render `html` for the page language `page`, expanding each-lang blocks with
 * `all` (every language, in order).
 */
export function renderTemplate<L extends string>(
  html: string,
  page: TemplateLang<L>,
  all: readonly TemplateLang<L>[],
): string {
  // Expand the blocks after the page itself, so filled blocks are not filled twice.
  const blocks: string[] = [];
  const skeleton = html.replace(EACH_LANG, (_whole, inner: string) => {
    blocks.push(all.map((l) => fill(inner, l)).join(""));
    return `<!--each-lang:${blocks.length - 1}-->`;
  });
  return fill(skeleton, page).replace(
    /<!--each-lang:(\d+)-->/g,
    (_whole, i: string) => blocks[Number(i)] ?? "",
  );
}
