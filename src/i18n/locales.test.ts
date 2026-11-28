import { describe, expect, it } from "vitest";
import { formatLocale, isLang, pickLanguage } from "./locales";

describe("pickLanguage", () => {
  it("takes the first supported browser language", () => {
    expect(pickLanguage(["pl-PL", "en-US"])).toBe("pl");
    expect(pickLanguage(["ja", "fr-CA", "de"])).toBe("fr");
    expect(pickLanguage(["DE-at"])).toBe("de");
  });

  it("falls back to English", () => {
    expect(pickLanguage([])).toBe("en");
    expect(pickLanguage(["ja-JP", "zh"])).toBe("en");
    expect(pickLanguage([42, null, "", "<script>"])).toBe("en");
  });
});

describe("formatLocale", () => {
  it("uses the browser's regional variant of the page language", () => {
    expect(formatLocale("en", ["en-US", "de-DE"])).toBe("en-US");
    expect(formatLocale("en", ["de-DE", "en-GB"])).toBe("en-GB");
    expect(formatLocale("de", ["de-AT"])).toBe("de-AT");
    expect(formatLocale("fr", ["fr-ca"])).toBe("fr-CA");
  });

  it("falls back to the language's default locale", () => {
    expect(formatLocale("en", ["en"])).toBe("en-GB");
    expect(formatLocale("en", ["de-DE"])).toBe("en-GB");
    expect(formatLocale("de", [])).toBe("de-DE");
    expect(formatLocale("fr", ["fr"])).toBe("fr-FR");
    expect(formatLocale("pl", ["pl", "en-US"])).toBe("pl-PL");
  });

  it("ignores invalid tags", () => {
    expect(formatLocale("en", ["en-!!", 7, "en-US"])).toBe("en-US");
  });
});

describe("isLang", () => {
  it("accepts only the supported languages", () => {
    expect(isLang("pl")).toBe(true);
    expect(isLang("es")).toBe(false);
    expect(isLang("de-DE")).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });
});
