/**
 * Task 0014: no user-visible text is hard-coded in page code or templates –
 * it all comes from the catalogs in src/i18n/. Technical strings (ids, CSS,
 * SVG attributes, event names, error messages) and symbols are allowed.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { CATALOGS } from "../src/i18n/catalogs";
import { messageTexts } from "../src/i18n/translate";

const ROOT = join(import.meta.dirname, "..");
const PAGES = join(ROOT, "src/pages");

function files(dir: string, test: (name: string) => boolean): string[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter(test)
    .map((f) => join(dir, f));
}

/** Every message of every language: a literal equal to one is a hard-coded UI string. */
const MESSAGES = new Set(
  Object.values(CATALOGS).flatMap((byNs) =>
    Object.values(byNs).flatMap((c) => Object.values(c).flatMap(messageTexts)),
  ),
);

const KEY_NAMES = /^(Arrow(Up|Down|Left|Right)|Page(Up|Down)|Home|End|Enter|Escape|Tab)$/;

/**
 * A string looks like prose when it has a word of 3+ letters and is not a
 * single lower-case technical token ("middle", "stroke-width", "compassN",
 * "moonPath.location"), a CSS value/selector or a media query – or when it is
 * a catalog message ("klein", "Pause").
 */
function looksLikeProse(text: string): boolean {
  const s = text.trim();
  if (KEY_NAMES.test(s)) return false; // KeyboardEvent.key values (task 0009)
  if (MESSAGES.has(s)) return true;
  if (!/\p{L}{3,}/u.test(s)) return false;
  if (/^[a-z][\w.-]*$/.test(s)) return false; // identifier, attribute, key or event name
  if (/^(#|\.|\[|--|var\(|url\(|rgba?\(|translate\(|\(prefers-)/.test(s)) return false; // CSS
  return true;
}

/** Literals passed to `new Error(...)` / `throw` are developer messages, not UI text. */
function inErrorMessage(node: ts.Node): boolean {
  for (let p = node.parent; p !== undefined; p = p.parent) {
    if (ts.isNewExpression(p) && ts.isIdentifier(p.expression) && p.expression.text === "Error") {
      return true;
    }
    if (ts.isStatement(p)) return false;
  }
  return false;
}

/** Shader source marked `/* glsl *\/` (the three.js convention) is code, not UI text (task 0040). */
function isShaderSource(node: ts.Node, text: string): boolean {
  // On the same line as the `=` before it, TypeScript counts the comment as trailing.
  const comments = [
    ...(ts.getLeadingCommentRanges(text, node.pos) ?? []),
    ...(ts.getTrailingCommentRanges(text, node.pos) ?? []),
  ];
  return comments.some((c) => text.slice(c.pos, c.end) === "/* glsl */");
}

function proseLiterals(file: string): string[] {
  const code = readFileSync(file, "utf8");
  const src = ts.createSourceFile(file, code, ts.ScriptTarget.ES2022, true);
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || ts.isTypeNode(node)) return;
    if (isShaderSource(node, code)) return;
    let text: string | null = null;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) text = node.text;
    else if (ts.isTemplateExpression(node)) {
      text = [node.head.text, ...node.templateSpans.map((s) => s.literal.text)].join(" ");
    }
    if (text !== null && looksLikeProse(text) && !inErrorMessage(node)) {
      const { line } = src.getLineAndCharacterOfPosition(node.getStart());
      found.push(`${relative(ROOT, file)}:${line + 1}: ${JSON.stringify(text)}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(src);
  return found;
}

/** Visible text in a template: text nodes and text-bearing attributes outside markers. */
function templateProse(file: string): string[] {
  const html = readFileSync(file, "utf8")
    .replace(/<!--[\s\S]*?-->/g, "")
    // Language-neutral content (formulas) is marked translate="no".
    .replace(/<(\w+)[^>]*\stranslate="no"[^>]*>[\s\S]*?<\/\1>/g, "")
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "");
  const found: string[] = [];
  for (const m of html.matchAll(/\s(aria-label|title|alt|placeholder|content)="([^"]*)"/g)) {
    const value = m[2] ?? "";
    if (m[1] !== "content" && looksLikeProse(value)) found.push(`${m[1]}="${value}"`);
  }
  for (const m of html.matchAll(/<meta[^>]*\sname="description"[^>]*>/g)) {
    if (/\scontent="/.test(m[0])) found.push(m[0]);
  }
  const text = html.replace(/<[^>]*>/g, "\n").replace(/\{\{\{?\w+\}?\}\}/g, "");
  for (const chunk of text.split("\n")) {
    if (looksLikeProse(chunk) || /\p{L}/u.test(chunk.replace(/[—·•→←‹›−]/gu, "").trim())) {
      found.push(JSON.stringify(chunk.trim()));
    }
  }
  return found.map((f) => `${relative(ROOT, file)}: ${f}`);
}

describe("no hard-coded UI strings", () => {
  const sources = files(
    PAGES,
    (f) => f.endsWith(".ts") && !f.endsWith(".test.ts") && !f.endsWith(".bench.ts"),
  );

  it("finds the page sources", () => {
    expect(sources.length).toBeGreaterThan(10);
  });

  it("page code takes every text from the catalogs", () => {
    expect(sources.flatMap(proseLiterals)).toEqual([]);
  });

  it("page templates contain only markers, symbols and translate=no content", () => {
    const templates = files(PAGES, (f) => f.endsWith("page.html"));
    expect(templates).toHaveLength(5);
    expect(templates.flatMap(templateProse)).toEqual([]);
  });

  it("the checks catch prose", () => {
    expect(looksLikeProse("Mond unter dem Horizont")).toBe(true);
    expect(looksLikeProse("Tage abspielen")).toBe(true);
    expect(looksLikeProse("Köln")).toBe(true);
    expect(looksLikeProse("Sydney")).toBe(true);
    expect(looksLikeProse("Pause")).toBe(true);
    expect(looksLikeProse("stroke-dasharray")).toBe(false);
    expect(looksLikeProse("var(--moon)")).toBe(false);
    expect(looksLikeProse("δ = ")).toBe(false);
  });
});
