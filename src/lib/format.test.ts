import { describe, expect, it } from "vitest";
import { createFormatter } from "./format";

// 2026-11-27 19:05 UTC = 20:05 in Europe/Berlin (the test timezone).
const T = Date.UTC(2026, 10, 27, 19, 5);
// 2026-03-15 03:00 Berlin time.
const EARLY = new Date(2026, 2, 15, 3, 0).getTime();
/** ICU versions differ in which no-break space they use; compare with plain spaces. */
const sp = (s: string): string => s.replace(/[\u00a0\u202f]/g, " ");

describe("createFormatter (de-DE, Europe/Berlin)", () => {
  const de = createFormatter("de-DE");

  it("formats times and dates like the legacy toLocale*String calls", () => {
    expect(de.time(T)).toBe(
      new Date(T).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }),
    );
    expect(de.time(T)).toBe("20:05");
    expect(de.time(EARLY)).toBe("03:00");
    expect(de.hour(EARLY)).toBe("3:00");
    expect(de.date(T)).toBe("27. November 2026");
    expect(de.longDate(T)).toBe("Freitag, 27. November 2026");
    expect(de.weekdayShort(T)).toBe("Fr");
    expect(de.dayMonthShort(new Date(2025, 5, 21).getTime())).toBe("21. Juni");
    expect(de.month(new Date(2025, 0, 5).getTime(), "narrow")).toBe("J");
  });

  it("writes day and full month name, with the Polish genitive (task 0009)", () => {
    const june21 = new Date(2025, 5, 21).getTime();
    expect(de.dayMonth(june21)).toBe("21. Juni");
    expect(createFormatter("en-GB").dayMonth(june21)).toBe("21 June");
    expect(createFormatter("en-US").dayMonth(june21)).toBe("June 21");
    expect(createFormatter("fr-FR").dayMonth(june21)).toBe("21 juin");
    expect(createFormatter("pl-PL").dayMonth(june21)).toBe("21 czerwca");
  });

  it("rounds degrees like Math.round and never shows -0", () => {
    expect(de.deg(61.6)).toBe("62°");
    expect(de.deg(-2.5)).toBe("-2°");
    expect(de.deg(-0.4)).toBe("0°");
    expect(de.deg(0)).toBe("0°");
  });

  it("formats decimals with a decimal comma and grouping", () => {
    for (const x of [0, 2.345, -0.04, 12.5, 0.125, -23.44, 90]) {
      for (const digits of [1, 2]) {
        expect(de.decimal(x, digits)).toBe(x.toFixed(digits).replace(".", ","));
      }
    }
    expect(de.decimal(1234.567, 2)).toBe("1.234,57");
    expect(de.integer(12.4)).toBe("12");
    expect(sp(de.percent(0.5))).toBe("50 %");
  });

  it("joins lists as the locale does", () => {
    expect(de.list(["Venus"])).toBe("Venus");
    expect(de.list(["Venus", "Mars", "Jupiter"])).toBe("Venus, Mars und Jupiter");
    expect(createFormatter("en-GB").list(["Venus", "Mars"])).toBe("Venus and Mars");
    expect(createFormatter("pl-PL").list(["Wenus", "Mars", "Jowisz"])).toBe("Wenus, Mars i Jowisz");
  });

  it("is cached per locale", () => {
    expect(createFormatter("de-DE")).toBe(de);
  });
});

describe("createFormatter in other locales", () => {
  it("en-GB: day before month, 24 h clock", () => {
    const f = createFormatter("en-GB");
    expect(f.longDate(T)).toMatch(/^Friday,? 27 November 2026$/);
    expect(f.time(T)).toBe("20:05");
    expect(f.hour(EARLY)).toBe("3:00");
    expect(f.decimal(1234.5, 1)).toBe("1,234.5");
    expect(f.percent(0.5)).toBe("50%");
  });

  it("en-US: month before day, 12 h clock without a leading zero", () => {
    const f = createFormatter("en-US");
    expect(f.longDate(T)).toBe("Friday, November 27, 2026");
    expect(sp(f.time(T))).toBe("8:05 PM");
    expect(sp(f.time(EARLY))).toBe("3:00 AM");
    expect(sp(f.hour(EARLY))).toBe("3 AM");
    expect(f.dayMonthShort(new Date(2025, 5, 21).getTime())).toBe("Jun 21");
  });

  it("fr-FR: lower-case names, narrow no-break space as group separator", () => {
    const f = createFormatter("fr-FR");
    expect(f.longDate(T)).toBe("vendredi 27 novembre 2026");
    expect(f.weekdayShort(T)).toBe("ven");
    expect(sp(f.decimal(1234.5, 1))).toBe("1 234,5");
    expect(sp(f.percent(0.5))).toBe("50 %");
  });

  it("pl-PL: genitive month, no grouping below five digits", () => {
    const f = createFormatter("pl-PL");
    expect(f.date(T)).toBe("27 listopada 2026");
    expect(f.weekdayShort(T)).toBe("pt");
    expect(f.decimal(1234.5, 1)).toBe("1234,5");
    expect(sp(f.decimal(12345.5, 1))).toBe("12 345,5");
    expect(f.deg(-23.44)).toBe("-23°");
  });
});
