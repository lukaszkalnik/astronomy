import { expect, test, type Page } from "@playwright/test";
import { expectNoHorizontalScrollAt360, expectNoProblems, trackProblems } from "./helpers";

/** Task 0014: every page in every language, language detection, en-US vs en-GB. */
const LANGS = ["de", "en", "fr", "pl"] as const;
const PAGES = [
  { path: "", ready: "#scene", filled: "#play" },
  { path: "moon-path.html", ready: "#sky *", filled: "#when" },
  { path: "sunset.html", ready: "#durSel", filled: "#latVal" },
] as const;
const NOW = new Date("2026-03-15T21:00:00+01:00");

/** ICU versions differ in which no-break space they use; compare with plain spaces. */
const visibleText = (page: Page): Promise<string> =>
  page.evaluate(() => document.body.innerText.replace(/[\u00a0\u202f]/g, " "));

for (const lang of LANGS) {
  for (const p of PAGES) {
    test(`${lang}/${p.path || "index.html"}: loads, fully translated, fits 360 px`, async ({
      page,
    }) => {
      const problems = trackProblems(page);
      await page.clock.setFixedTime(NOW);
      await page.goto(`${lang}/${p.path}`);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator(p.ready).first()).toBeAttached();
      await expect(page.locator(p.filled)).not.toBeEmpty();

      const text = await visibleText(page);
      // No catalog key ("moonPath.heading") and no unfilled placeholder ("{deg}").
      expect(text).not.toMatch(/\b(common|moonPath|sunset|orrery)\.[a-zA-Z]+\b/);
      expect(text).not.toMatch(/\{\w+\}/);
      const title = await page.title();
      expect(title.length).toBeGreaterThan(5);

      await expectNoHorizontalScrollAt360(page);
      expectNoProblems(problems);
    });
  }
}

test.describe("text in figures follows the page language", () => {
  test("Polish compass points on the sky figure", async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await page.goto("pl/moon-path.html");
    await expect(page.locator("#sky text", { hasText: /^Pd$/ })).toHaveCount(1);
    await expect(page.locator("#place option:checked")).toHaveText("Kolonia");
  });

  test("French play button on the sunset page", async ({ page }) => {
    await page.goto("fr/sunset.html");
    await page.locator("#play").click();
    await expect(page.locator("#play")).toHaveText(/^(Pause|Lecture)$/);
    await expect(page.locator("#latVal")).toHaveText(/^51,0\s?° N$/);
  });
});

test.describe("root redirects to the browser language", () => {
  for (const [locale, lang] of [
    ["fr-FR", "fr"],
    ["pl", "pl"],
    ["de-AT", "de"],
    ["en-US", "en"],
    ["ja-JP", "en"],
  ] as const) {
    test.describe(`browser ${locale}`, () => {
      test.use({ locale });
      test(`→ /${lang}/`, async ({ page, baseURL }) => {
        const problems = trackProblems(page);
        await page.goto("./");
        await expect(page).toHaveURL(`${baseURL ?? ""}${lang}/`);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        expectNoProblems(problems);
      });
    });
  }

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });
    test("lists every language", async ({ page }) => {
      await page.goto("./");
      for (const name of ["Deutsch", "English", "Français", "Polski"]) {
        await expect(page.getByRole("link", { name })).toBeVisible();
      }
    });
  });
});

test.describe("English formats and spelling follow the browser locale", () => {
  test.describe("en-US", () => {
    test.use({ locale: "en-US" });
    test("month-first dates, 12-hour clock, US spelling", async ({ page }) => {
      await page.clock.setFixedTime(NOW);
      await page.goto("en/moon-path.html");
      await expect(page.locator("#when")).toHaveText(/^Sunday, March 15, 2026, 9:00\sPM$/);
      await expect(page.locator(".tips li").first()).toContainText("“Full moon ›”");

      await page.goto("en/sunset.html");
      await expect(page.locator(".fineprint")).toContainText("center of the solar disk");
      await expect(page.locator(".fineprint")).not.toContainText("centre");
    });
  });

  test.describe("en-GB", () => {
    test.use({ locale: "en-GB" });
    test("day-first dates, 24-hour clock, British spelling", async ({ page }) => {
      await page.clock.setFixedTime(NOW);
      await page.goto("en/moon-path.html");
      await expect(page.locator("#when")).toHaveText(/^Sunday,? 15 March 2026, 21:00$/);
      await expect(page.locator(".tips li").first()).toContainText("‘Full moon ›’");

      await page.goto("en/sunset.html");
      await expect(page.locator(".fineprint")).toContainText("centre of the solar disc");
    });
  });
});
