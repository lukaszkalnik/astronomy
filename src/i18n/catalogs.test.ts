import { describe, expect, it } from "vitest";
import { CATALOGS, EN_US_OVERRIDES, lookupMessage, NAMESPACES, type AnyCatalog } from "./catalogs";
import { LANGS } from "./locales";
import { parseRich } from "./rich";
import { messageTexts, type Message } from "./translate";

const texts = messageTexts;
const placeholders = (m: Message): string[] =>
  [
    ...new Set(texts(m).flatMap((s) => [...s.matchAll(/\{(\w+)\}/g)].map((x) => x[1] ?? ""))),
  ].sort();
const entries = (c: AnyCatalog): [string, Message][] => Object.entries(c);

describe("catalogs", () => {
  for (const ns of NAMESPACES) {
    const source = CATALOGS.de[ns];

    for (const lang of LANGS) {
      const catalog = CATALOGS[lang][ns];

      it(`${lang}/${ns}: same keys and placeholders as German, no empty strings`, () => {
        expect(Object.keys(catalog).sort()).toEqual(Object.keys(source).sort());
        for (const [key, msg] of entries(catalog)) {
          const src = source[key];
          if (src === undefined) throw new Error(`extra key ${key}`);
          expect(placeholders(msg), `${lang}/${ns}.${key}`).toEqual(placeholders(src));
          expect(typeof msg, `${lang}/${ns}.${key} plural or not`).toBe(typeof src);
          for (const s of texts(msg)) {
            expect(s.trim(), `${lang}/${ns}.${key} is empty`).not.toBe("");
            expect(s, `${lang}/${ns}.${key} has outer whitespace`).toBe(s.trim());
            expect(() => parseRich(s), `${lang}/${ns}.${key} markup`).not.toThrow();
          }
        }
      });
    }

    it(`${ns}: en-US overrides only existing keys, with different text`, () => {
      const us = EN_US_OVERRIDES[ns] ?? {};
      for (const [key, msg] of entries(us)) {
        const en = CATALOGS.en[ns][key];
        expect(en, `en-US/${ns}.${key} not in en`).toBeDefined();
        expect(msg, `en-US/${ns}.${key} equals en`).not.toEqual(en);
        expect(placeholders(msg)).toEqual(placeholders(en ?? ""));
      }
    });
  }

  it("page namespaces do not reuse common keys (they are merged at runtime)", () => {
    const common = new Set(Object.keys(CATALOGS.de.common));
    for (const ns of NAMESPACES.filter((n) => n !== "common")) {
      expect(Object.keys(CATALOGS.de[ns]).filter((k) => common.has(k))).toEqual([]);
    }
  });

  it("French puts a narrow no-break space before : ; ? ! and inside « »", () => {
    for (const ns of NAMESPACES) {
      for (const [key, msg] of entries(CATALOGS.fr[ns])) {
        for (const s of texts(msg)) {
          expect(s, `fr/${ns}.${key}`).not.toMatch(/[^\u202f][:;?!»]|«[^\u202f]/u);
        }
      }
    }
  });

  it("uses typographic apostrophes and quotes, not ASCII ones", () => {
    for (const lang of LANGS) {
      for (const ns of NAMESPACES) {
        for (const [key, msg] of entries(CATALOGS[lang][ns])) {
          for (const s of texts(msg)) expect(s, `${lang}/${ns}.${key}`).not.toMatch(/['"]/);
        }
      }
    }
  });
});

describe("lookupMessage", () => {
  it("finds namespaced keys", () => {
    expect(lookupMessage("pl", "common.compassN")).toBe("Pn");
    expect(lookupMessage("en", "moonPath.placeCologne")).toBe("Cologne");
  });

  it("throws for bad, unknown and inherited keys", () => {
    expect(() => lookupMessage("de", "heading")).toThrow(/Bad message key/);
    expect(() => lookupMessage("de", "nope.heading")).toThrow(/Bad message key/);
    expect(() => lookupMessage("de", "moonPath.nope")).toThrow(/Unknown message key/);
    expect(() => lookupMessage("de", "moonPath.toString")).toThrow(/Unknown message key/);
    expect(() => lookupMessage("de", "moonPath.heading.x")).toThrow(/Bad message key/);
  });
});
