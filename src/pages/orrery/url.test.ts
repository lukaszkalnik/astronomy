import { describe, expect, it } from "vitest";
import { orrerySearch, parseOrreryUrl } from "./url";

describe("orrery URL state", () => {
  it("round-trips a moment to the minute", () => {
    const tMs = Date.UTC(2026, 11, 15, 20, 5);
    expect(orrerySearch(tMs)).toBe("?d=2026-12-15T20%3A05Z");
    expect(parseOrreryUrl(orrerySearch(tMs))).toEqual({ tMs });
  });

  it("writes nothing without a chosen moment", () => {
    expect(orrerySearch(null)).toBe("");
    expect(parseOrreryUrl("")).toEqual({});
  });

  it("ignores malformed or malicious values", () => {
    for (const q of [
      "?d=tomorrow",
      "?d=2026-02-30T10:00Z",
      "?d=3000-01-01",
      "?d=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E",
    ]) {
      expect(parseOrreryUrl(q)).toEqual({});
    }
  });
});
