// @ts-check
import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import globals from "globals";
import tseslint from "typescript-eslint";

/** Security selectors for no-restricted-syntax (shared, because a later config block replaces the option). */
const securitySyntax = [
  {
    selector:
      "AssignmentExpression > MemberExpression.left[property.name=/^(innerHTML|outerHTML)$/]",
    message:
      "Do not assign HTML strings; use textContent/setAttribute or the builders in src/i18n/dom.ts.",
  },
  {
    selector: "CallExpression[callee.property.name='insertAdjacentHTML']",
    message:
      "Do not insert HTML strings; use textContent/setAttribute or the builders in src/i18n/dom.ts.",
  },
  {
    selector:
      "CallExpression[callee.object.name='document'][callee.property.name=/^(write|writeln)$/]",
    message: "Do not use document.write; build DOM nodes instead.",
  },
];

export default tseslint.config(
  { ignores: ["dist/", "coverage/", "playwright-report/", "test-results/", "node_modules/"] },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: {
        projectService: {
          allowDefaultProject: [
            "eslint.config.js",
            "vite.config.ts",
            "vitest.config.ts",
            "playwright.config.ts",
            "build/*.ts",
          ],
          defaultProject: "tsconfig.node.json",
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    // Security rules (CLAUDE.md "Security & privacy"): no HTML-string sinks,
    // no code from strings. A constant-only template may disable the rule on
    // one line with a comment explaining why it is safe.
    rules: {
      "no-eval": "error",
      "no-new-func": "error",
      "no-script-url": "error",
      "no-restricted-syntax": ["error", ...securitySyntax],
    },
  },
  {
    // The astronomy core is pure (CLAUDE.md "Architecture"): no DOM, no
    // browser globals, no clock, no randomness. Time is always passed in.
    files: ["src/lib/astro/**/*.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        ...[
          "window",
          "document",
          "navigator",
          "location",
          "localStorage",
          "sessionStorage",
          "self",
          "globalThis",
          "performance",
          "fetch",
          "setTimeout",
          "setInterval",
          "requestAnimationFrame",
        ].map((name) => ({ name, message: "src/lib/astro is pure: no DOM or browser globals." })),
      ],
      "no-restricted-properties": [
        "error",
        { object: "Date", property: "now", message: "Pass the time in explicitly (tMs)." },
        { object: "Math", property: "random", message: "src/lib/astro is deterministic." },
      ],
      "no-restricted-syntax": [
        "error",
        ...securitySyntax,
        {
          selector: "NewExpression[callee.name='Date'][arguments.length=0]",
          message: "Pass the time in explicitly (tMs) instead of reading the clock.",
        },
      ],
    },
  },
  {
    // Pages use only the public API of the astronomy core (task 0004).
    files: ["src/pages/**/*.ts", "tests/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "lib/astro/.+",
              message: "Import from src/lib/astro (index.ts), not from its internal modules.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["*.config.{js,ts}", "build/**/*.ts"],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    // One-off Node scripts (e.g. fixture generators): not part of a TS project,
    // so no type-aware rules.
    files: ["scripts/**/*.mjs"],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: { ...globals.node } },
  },
  prettier,
);
