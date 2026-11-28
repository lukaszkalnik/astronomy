/**
 * Minimal rich text in catalog messages: only `<strong>…</strong>` and
 * `<em>…</em>`, not nested. Everything else is plain text (escaped in HTML,
 * set via textContent in the DOM). Shared by the build-time HTML generator and
 * the runtime, so both accept exactly the same markup.
 */

export type RichTag = "strong" | "em";
export interface RichPart {
  tag: RichTag | null;
  text: string;
}

const TAG = /<(\/?)(strong|em)>/g;

/** Split a message into plain and emphasised parts. Throws on unbalanced or nested tags. */
export function parseRich(msg: string): RichPart[] {
  const parts: RichPart[] = [];
  let open: RichTag | null = null;
  let last = 0;
  for (const m of msg.matchAll(TAG)) {
    const closing = m[1] === "/";
    const tag = m[2] as RichTag;
    const text = msg.slice(last, m.index);
    if (text) parts.push({ tag: open, text });
    last = m.index + m[0].length;
    if (closing) {
      if (open !== tag) throw new Error(`Unexpected </${tag}> in message: ${msg}`);
      open = null;
    } else {
      if (open) throw new Error(`Nested <${tag}> in message: ${msg}`);
      open = tag;
    }
  }
  if (open) throw new Error(`Unclosed <${open}> in message: ${msg}`);
  const rest = msg.slice(last);
  if (rest) parts.push({ tag: null, text: rest });
  return parts;
}

/** Message without its markup (for attributes, `<title>` and canvas text). */
export function plainText(msg: string): string {
  return parseRich(msg)
    .map((p) => p.text)
    .join("");
}
