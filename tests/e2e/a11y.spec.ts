import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Task 0009: automated accessibility checks with axe-core. Zero violations of
 * WCAG 2.0–2.2 A/AA and axe best practices on every generated page.
 */
const LANGS = ["de", "en", "fr", "pl"] as const;
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

async function expectNoAxeViolations(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const report = violations.map(
    (v) =>
      `${v.impact ?? "?"} ${v.id}: ${v.help}\n` +
      v.nodes.map((n) => `  ${n.target.join(" ")} – ${n.failureSummary ?? ""}`).join("\n"),
  );
  expect(violations, report.join("\n")).toEqual([]);
}

test.use({ reducedMotion: "reduce" });

for (const lang of LANGS) {
  test(`${lang}/privacy.html has no axe violations (task 0017)`, async ({ page }) => {
    await page.goto(`${lang}/privacy.html`);
    await expect(page.locator("#contactEmail a")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expectNoAxeViolations(page);
  });

  test(`${lang}/ (moon path) has no axe violations`, async ({ page }) => {
    await page.goto(`${lang}/moon-path.html`);
    await expect(page.locator("#sky *").first()).toBeAttached();
    await page.evaluate(() => document.fonts.ready);
    await expectNoAxeViolations(page);
  });

  test(`${lang}/sunset.html has no axe violations`, async ({ page }) => {
    await page.goto(`${lang}/sunset.html`);
    await expect(page.locator("#durSel")).not.toHaveText("—");
    await page.evaluate(() => document.fonts.ready);
    await expectNoAxeViolations(page);
  });

  test(`${lang}/ has no axe violations`, async ({ page }) => {
    await page.goto(`${lang}/`);
    await expect(page.locator("#play")).not.toBeEmpty();
    await page.evaluate(() => document.fonts.ready);
    await expectNoAxeViolations(page);
  });

  test(`${lang}/ on the ground (task 0029) has no axe violations`, async ({ page }) => {
    // Surface view with its horizon labels, the enlarge switch shown and pressed.
    await page.goto(
      `${lang}/?d=2026-12-21T19:30Z&dist=0.00013&az=40&el=10&desc=1&laz=135&lalt=20&fov=70&place=sydney&big=1`,
    );
    await expect(page.locator("#enlargeSky")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expectNoAxeViolations(page);
  });
}

test("404 page has no axe violations", async ({ page }) => {
  await page.goto("404.html");
  await expectNoAxeViolations(page);
});

test("root page: the no-JavaScript language list has no axe violations", async ({ page }) => {
  // axe runs as a script, so it cannot check a page with JavaScript disabled.
  // Serve the root page with its redirect script removed and the <noscript>
  // list unwrapped instead: axe then sees what a visitor without JS sees.
  await page.route(/\/index\.html$/, async (route) => {
    const res = await route.fetch();
    const html = (await res.text())
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
      .replace(/<\/?noscript>/g, "");
    await route.fulfill({ response: res, body: html });
  });
  await page.goto("index.html");
  await expect(page.getByRole("link", { name: "Deutsch" })).toBeVisible();
  await expectNoAxeViolations(page);
});

test("figure labels follow the state (task 0009)", async ({ page }) => {
  await page.goto("de/sunset.html?lat=50&day=172");
  await expect(page.locator("#sky")).toHaveAttribute(
    "aria-label",
    /Ansicht: Seitenansicht.*Breite φ = 50,0° N, Deklination δ = 23,4°\.$/,
  );
  await expect(page.locator("#horizon")).toHaveAttribute(
    "aria-label",
    /am gewählten Tag \d+,\d\d min\.$/,
  );
  await page.getByRole("button", { name: "Tromsø" }).click();
  await expect(page.locator("#horizon")).toHaveAttribute("aria-label", /keinen Sonnenuntergang\.$/);

  await page.goto("de/moon-path.html?d=2026-06-21T20:00Z&place=berlin");
  await expect(page.locator("#sky")).toHaveAttribute("aria-label", /: Mond .+, Sonne .+\.$/);
  await expect(page.locator("#phase")).toHaveAttribute("aria-label", /^Mondphase: .+, \d+\s%$/);
});

/** WCAG 1.4.10 reflow: 320 CSS px (= 400 % zoom of a 1280 px window), no sideways scroll. */
for (const path of [
  "fr/moon-path.html",
  "fr/sunset.html",
  "fr/",
  "pl/moon-path.html",
  "pl/sunset.html",
  "pl/",
  "fr/privacy.html",
  "pl/privacy.html",
]) {
  test(`${path} reflows at 320 px without horizontal scroll`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  });
}
