import { describe, expect, it } from "vitest";
import { parseRich, plainText } from "./rich";

describe("parseRich", () => {
  it("splits plain text and strong/em parts", () => {
    expect(parseRich("a <strong>b</strong> c <em>d</em>")).toEqual([
      { tag: null, text: "a " },
      { tag: "strong", text: "b" },
      { tag: null, text: " c " },
      { tag: "em", text: "d" },
    ]);
    expect(parseRich("")).toEqual([]);
  });

  it("keeps any other markup as plain text", () => {
    expect(parseRich('<img src=x onerror="alert(1)">')).toEqual([
      { tag: null, text: '<img src=x onerror="alert(1)">' },
    ]);
    expect(parseRich("<b>x</b>")).toEqual([{ tag: null, text: "<b>x</b>" }]);
  });

  it("rejects unbalanced and nested tags", () => {
    expect(() => parseRich("<strong>x")).toThrow(/Unclosed/);
    expect(() => parseRich("x</em>")).toThrow(/Unexpected/);
    expect(() => parseRich("<em><strong>x</strong></em>")).toThrow(/Nested/);
  });
});

describe("plainText", () => {
  it("drops the markup", () => {
    expect(plainText("Nicht — <em>die Bahn</em>")).toBe("Nicht — die Bahn");
  });
});
