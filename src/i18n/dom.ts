/**
 * Tiny, safe DOM helpers. Text goes in via `textContent`, attributes via
 * `setAttribute` – never through HTML strings (CLAUDE.md "Security & privacy").
 */

import { parseRich, plainText } from "./rich";

const SVG_NS = "http://www.w3.org/2000/svg";

/** `document.getElementById` that checks the element type and throws a clear error if it is missing. */
export function byId<T extends Element>(id: string, type: abstract new () => T): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Element #${id} not found`);
  if (!(el instanceof type)) throw new Error(`Element #${id} is not a ${type.name}`);
  return el;
}

export type SvgAttrs = Record<string, string | number>;

/** Create an SVG element with attributes and children (nodes or plain text). */
export function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: SvgAttrs = {},
  children: readonly (Node | string)[] = [],
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, String(value));
  for (const child of children) el.append(child);
  return el;
}

/** A catalog message as DOM nodes: text nodes plus `<strong>`/`<em>` elements (see rich.ts). */
export function richNodes(msg: string): Node[] {
  return parseRich(msg).map((p) => {
    if (!p.tag) return document.createTextNode(p.text);
    const el = document.createElement(p.tag);
    el.textContent = p.text;
    return el;
  });
}

const ATTR_PREFIX = "data-i18n-";

/**
 * Replace the messages of build-time markers (`data-i18n`, `data-i18n-ATTR`,
 * see template.ts) for which `lookup` returns a message, e.g. the US-English
 * spelling on an English page. Keys without a message keep their text.
 */
export function applyMessages(root: ParentNode, lookup: (key: string) => string | undefined): void {
  for (const el of root.querySelectorAll("[data-i18n]")) {
    const msg = lookup(el.getAttribute("data-i18n") ?? "");
    if (msg !== undefined) el.replaceChildren(...richNodes(msg));
  }
  for (const el of root.querySelectorAll("*")) {
    for (const { name, value } of [...el.attributes]) {
      if (!name.startsWith(ATTR_PREFIX)) continue;
      const msg = lookup(value);
      if (msg !== undefined) el.setAttribute(name.slice(ATTR_PREFIX.length), plainText(msg));
    }
  }
}
