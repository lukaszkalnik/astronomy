/**
 * Locale-aware formatting helpers (Intl), one set per formatting locale
 * (task 0014: the most specific browser locale of the page language, see
 * `formatLocale` in src/i18n/locales.ts). Times are shown in the device
 * timezone. No words here: text around the values comes from the catalogs.
 */

export interface Formatter {
  readonly locale: string;
  /** Clock time: "21:05" (de, en-GB, fr, pl), "9:05 PM" (en-US). */
  time(tMs: number): string;
  /** Full hour for chart labels: "3:00", "15:00" (24 h locales), "3 PM" (12 h locales). */
  hour(tMs: number): string;
  /** "27. November 2026", "27 November 2026", "November 27, 2026" */
  date(tMs: number): string;
  /** "Freitag, 27. November 2026", "Friday, November 27, 2026" */
  longDate(tMs: number): string;
  /** Short weekday without a trailing dot: "Fr", "Fri", "ven", "pt" */
  weekdayShort(tMs: number): string;
  /** Day and full month name: "21. Juni", "21 June", "June 21", "21 czerwca" (screen-reader text). */
  dayMonth(tMs: number): string;
  /** Day and abbreviated month: "21. Juni", "21 Jun", "Jun 21" */
  dayMonthShort(tMs: number): string;
  /** Month name of `tMs`, abbreviated ("Jan", "janv.") or a single letter. */
  month(tMs: number, width: "short" | "narrow"): string;
  /** Angle rounded to whole degrees: "-5°", "62°". Rounds like Math.round (halves up). */
  deg(deg: number): string;
  /** Number with a fixed number of decimals: `decimal(2.345, 2)` → "2,35" (de) / "2.35" (en). */
  decimal(x: number, digits: number): string;
  /** Whole number: "2015" style years are not numbers – pass them as text. */
  integer(x: number): string;
  /** Fraction 0…1 as a whole percentage: "50 %" (de, fr), "50%" (en, pl). */
  percent(fraction: number): string;
  /** Names joined as the locale does it: "Venus, Mars und Jupiter", "Venus, Mars and Jupiter". */
  list(items: readonly string[]): string;
}

/** Whether the locale writes times with a 12-hour clock (en-US: "9:05 PM"). */
function uses12h(locale: string): boolean {
  const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle;
  return cycle === "h11" || cycle === "h12";
}

const formatters = new Map<string, Formatter>();

/** Formatter for `locale` (cached; Intl objects are costly to create). */
export function createFormatter(locale: string): Formatter {
  const cached = formatters.get(locale);
  if (cached) return cached;
  const dtf = (o: Intl.DateTimeFormatOptions): Intl.DateTimeFormat =>
    new Intl.DateTimeFormat(locale, o);
  const h12 = uses12h(locale);
  // 24 h locales keep two-digit hours ("03:05") like the legacy page; 12 h
  // locales would get "09:05 PM" that way, so they use numeric hours.
  const timeFmt = dtf({ hour: h12 ? "numeric" : "2-digit", minute: "2-digit" });
  const hourFmt = dtf(h12 ? { hour: "numeric" } : { hour: "numeric", minute: "2-digit" });
  const dateFmt = dtf({ day: "numeric", month: "long", year: "numeric" });
  const longDateFmt = dtf({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const weekdayFmt = dtf({ weekday: "short" });
  const dayMonthFmt = dtf({ day: "numeric", month: "short" });
  const dayMonthLongFmt = dtf({ day: "numeric", month: "long" });
  const monthFmt = { short: dtf({ month: "short" }), narrow: dtf({ month: "narrow" }) };
  const intFmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const percentFmt = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  const listFmt = new Intl.ListFormat(locale, { type: "conjunction" });
  const decimalFmts = new Map<number, Intl.NumberFormat>();

  const fmt: Formatter = {
    locale,
    time: (tMs) => timeFmt.format(tMs),
    hour: (tMs) => hourFmt.format(tMs),
    date: (tMs) => dateFmt.format(tMs),
    longDate: (tMs) => longDateFmt.format(tMs),
    weekdayShort: (tMs) => weekdayFmt.format(tMs).replace(/\.$/, ""),
    dayMonth: (tMs) => dayMonthLongFmt.format(tMs),
    dayMonthShort: (tMs) => dayMonthFmt.format(tMs),
    month: (tMs, width) => monthFmt[width].format(tMs),
    // `+ 0` turns -0 into 0, so "-0°" never appears.
    deg: (deg) => `${intFmt.format(Math.round(deg) + 0)}°`,
    decimal(x, digits) {
      let f = decimalFmts.get(digits);
      if (!f) {
        // Digit grouping as the locale does it ("1.234,56" in de; pl only from
        // five digits). Values above 999 only occur near polar day.
        f = new Intl.NumberFormat(locale, {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        });
        decimalFmts.set(digits, f);
      }
      return f.format(x);
    },
    integer: (x) => intFmt.format(x),
    percent: (fraction) => percentFmt.format(fraction),
    list: (items) => listFmt.format(items),
  };
  formatters.set(locale, fmt);
  return fmt;
}
