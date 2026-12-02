import { describe, expect, it } from "vitest";
import { contactEmail, obfuscatedEmail } from "./contact";

describe("contact e-mail (task 0017, req. 3a)", () => {
  it("is assembled into a valid address", () => {
    expect(contactEmail()).toMatch(/^[\w.]+@gmail\.com$/);
  });

  it("has a readable stand-in without @ or dots in the domain", () => {
    const fallback = obfuscatedEmail();
    expect(fallback).not.toContain("@");
    expect(fallback).toMatch(/ \[at\] gmail \[dot\] com$/);
    expect(fallback.replace(" [at] ", "@").replace(" [dot] ", ".")).toBe(contactEmail());
  });
});
