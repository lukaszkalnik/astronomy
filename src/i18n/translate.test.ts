import { describe, expect, it } from "vitest";
import { createTranslate, interpolate, selectPlural, type PluralMessage } from "./translate";

const days: PluralMessage = {
  one: "{count} dzień",
  few: "{count} dni (few)",
  many: "{count} dni",
  other: "{count} dnia",
};

describe("interpolate", () => {
  it("fills named placeholders and formats numbers for the locale", () => {
    expect(interpolate("{a} und {b}", { a: "x", b: 1234.5 }, "de-DE")).toBe("x und 1.234,5");
    expect(interpolate("{a} and {b}", { a: "x", b: 1234.5 }, "en-GB")).toBe("x and 1,234.5");
    expect(interpolate("no placeholders", {}, "de-DE")).toBe("no placeholders");
  });

  it("throws on a missing param", () => {
    expect(() => interpolate("Mond {deg}", {}, "de-DE")).toThrow(/Missing param \{deg\}/);
  });
});

describe("selectPlural", () => {
  it("picks the Polish forms for 1, 2, 5, 22, 25", () => {
    expect([1, 2, 5, 22, 25].map((n) => selectPlural(days, n, "pl-PL"))).toEqual([
      "{count} dzień",
      "{count} dni (few)",
      "{count} dni",
      "{count} dni (few)",
      "{count} dni",
    ]);
    // Fractions are "other" in Polish.
    expect(selectPlural(days, 1.5, "pl-PL")).toBe("{count} dnia");
  });

  it("falls back to other", () => {
    expect(selectPlural({ other: "x" }, 1, "de-DE")).toBe("x");
  });
});

describe("createTranslate", () => {
  const catalog = {
    hello: "Hallo {name}",
    days: { one: "{count} Tag", other: "{count} Tage" },
  };

  it("translates plain and plural messages", () => {
    const t = createTranslate(catalog, "de-DE");
    expect(t("hello", { name: "Welt" })).toBe("Hallo Welt");
    expect(t("days", { count: 1 })).toBe("1 Tag");
    expect(t("days", { count: 1000 })).toBe("1.000 Tage");
  });

  it("selects Polish plurals in a real message", () => {
    const t = createTranslate({ days }, "pl-PL");
    expect(t("days", { count: 22 })).toBe("22 dni (few)");
    expect(t("days", { count: 25 })).toBe("25 dni");
  });

  it("throws for unknown keys and plurals without a count", () => {
    const t = createTranslate(catalog, "de-DE") as unknown as (k: string, p?: object) => string;
    expect(() => t("nope")).toThrow(/Unknown message key: nope/);
    expect(() => t("toString")).toThrow(/Unknown message key/);
    expect(() => t("days", {})).toThrow(/numeric count/);
  });
});
