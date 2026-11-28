import { describe, expect, it } from "vitest";
import { escapeHtml, renderTemplate, richToHtml, type TemplateLang } from "./template";

const messages: Record<string, Record<string, string>> = {
  de: { "p.title": "Titel & mehr", "p.rich": "a <em>b</em> <i>c</i>", "p.name": "Deutsch" },
  en: { "p.title": "Title", "p.rich": "x", "p.name": "English" },
};

function lang(l: "de" | "en"): TemplateLang<"de" | "en"> {
  return {
    lang: l,
    message: (key) => {
      const m = messages[l]?.[key];
      if (m === undefined) throw new Error(`Unknown message key: ${key}`);
      return m;
    },
    vars: { lang: l, url: `https://x/${l}/?a=1&b="2"`, links: "<link />" },
  };
}
const ALL = [lang("de"), lang("en")];

describe("escapeHtml / richToHtml", () => {
  it("escapes markup but keeps strong/em", () => {
    expect(escapeHtml(`<a href="x">&</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
    expect(richToHtml("a <em>b</em> <i>c</i>")).toBe("a <em>b</em> &lt;i&gt;c&lt;/i&gt;");
  });
});

describe("renderTemplate", () => {
  it("fills element content, attributes and variables", () => {
    const html = `<html lang="{{lang}}"><title data-i18n="p.title"></title>
<meta property="og:url" content="{{url}}" />{{{links}}}
<p
  class="x"
  data-i18n="p.rich"
></p
><svg role="img" data-i18n-aria-label="p.rich"></svg>`;
    expect(renderTemplate(html, lang("de"), ALL))
      .toBe(`<html lang="de"><title data-i18n="p.title">Titel &amp; mehr</title>
<meta property="og:url" content="https://x/de/?a=1&amp;b=&quot;2&quot;" /><link />
<p
  class="x"
  data-i18n="p.rich"
>a <em>b</em> &lt;i&gt;c&lt;/i&gt;</p><svg role="img" aria-label="a b &lt;i&gt;c&lt;/i&gt;" data-i18n-aria-label="p.rich"></svg>`);
  });

  it("repeats each-lang blocks once per language", () => {
    const html = `<ul><!-- each-lang --><li lang="{{lang}}" data-i18n="p.name"></li><!-- /each-lang --></ul><p data-i18n="p.title"></p>`;
    expect(renderTemplate(html, lang("en"), ALL)).toBe(
      `<ul><li lang="de" data-i18n="p.name">Deutsch</li><li lang="en" data-i18n="p.name">English</li></ul><p data-i18n="p.title">Title</p>`,
    );
  });

  it("fails on unknown keys and variables, non-empty elements and duplicate attributes", () => {
    expect(() => renderTemplate(`<p data-i18n="p.nope"></p>`, lang("de"), ALL)).toThrow(
      /Unknown message key/,
    );
    expect(() => renderTemplate(`{{nope}}`, lang("de"), ALL)).toThrow(/Unknown template variable/);
    expect(() => renderTemplate(`<p data-i18n="p.title">x</p>`, lang("de"), ALL)).toThrow(
      /must be empty/,
    );
    expect(() =>
      renderTemplate(`<svg aria-label="x" data-i18n-aria-label="p.title"></svg>`, lang("de"), ALL),
    ).toThrow(/set twice/);
  });
});
