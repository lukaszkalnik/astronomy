/**
 * Values of the date and time inputs (`<input type="date">` / `type="time"`),
 * in the device's timezone (task 0027). Pure: the timezone is the one of the
 * JS runtime (Vitest pins Europe/Berlin).
 */
import { parseDateTimeParam } from "../../lib/urlState";

const pad = (n: number, width = 2): string => String(n).padStart(width, "0");

/** Local date of `tMs` as an input value: "2026-06-21". */
export function dateInputValue(tMs: number): string {
  const d = new Date(tMs);
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Local time of `tMs` as an input value, to the minute: "14:05". */
export function timeInputValue(tMs: number): string {
  const d = new Date(tMs);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * The moment of a local date ("2026-06-21") and time ("14:05", seconds
 * ignored; empty = 00:00), or null for anything invalid or outside 1900–2100.
 */
export function parseDateTimeInputs(date: string, time: string): number | null {
  const hhmm = time === "" ? "00:00" : time.slice(0, 5);
  return parseDateTimeParam(`${date}T${hhmm}`);
}
