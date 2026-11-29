import { describe, expect, it } from "vitest";
import { dateInputValue, parseDateTimeInputs, timeInputValue } from "./timeInput";

// Vitest runs with TZ=Europe/Berlin (CEST = UTC+2 in June).
describe("date and time inputs", () => {
  const tMs = Date.UTC(2026, 5, 21, 22, 5, 30);

  it("show the local date and time", () => {
    expect(dateInputValue(tMs)).toBe("2026-06-22");
    expect(timeInputValue(tMs)).toBe("00:05");
  });

  it("parse back to the moment (to the minute)", () => {
    expect(parseDateTimeInputs("2026-06-22", "00:05")).toBe(Date.UTC(2026, 5, 21, 22, 5));
    expect(parseDateTimeInputs("2026-06-22", "00:05:59")).toBe(Date.UTC(2026, 5, 21, 22, 5));
    expect(parseDateTimeInputs("2026-06-22", "")).toBe(Date.UTC(2026, 5, 21, 22, 0));
  });

  it("reject incomplete or out-of-range values", () => {
    expect(parseDateTimeInputs("", "12:00")).toBeNull();
    expect(parseDateTimeInputs("2026-02-30", "12:00")).toBeNull();
    expect(parseDateTimeInputs("1850-01-01", "12:00")).toBeNull();
    expect(parseDateTimeInputs("2026-06-22", "25:00")).toBeNull();
  });
});
