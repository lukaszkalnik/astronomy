import { expect, test } from "@playwright/test";
import { expectNoProblems, trackProblems } from "./helpers";

/** Task 0008: shared header with the navigation of all explainers, shared footer. */
const PAGES = [
  { path: "", nav: "Sonne, Erde, Mond", ready: "#scene" },
  { path: "moon-path.html", nav: "Mondbahn", ready: "#sky *" },
  { path: "sunset.html", nav: "Sonnenuntergang", ready: "#durSel" },
] as const;

for (const p of PAGES) {
  test(`${p.path || "index.html"}: header marks the current page, footer links the source`, async ({
    page,
  }) => {
    await page.goto(`de/${p.path}`);
    const nav = page.getByRole("navigation", { name: "Erklärstücke" });
    // The 3D model is the start page and comes first (task 0044).
    await expect(nav.getByRole("link")).toHaveText([
      "Sonne, Erde, Mond",
      "Mondbahn",
      "Sonnenuntergang",
    ]);
    await expect(nav.locator('[aria-current="page"]')).toHaveText(p.nav);
    await expect(nav.locator("[aria-current]")).toHaveCount(1);
    // One banner and one contentinfo landmark (page intros are inside <main>).
    await expect(page.getByRole("banner")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
    await expect(page.getByRole("link", { name: "Quelltext auf GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/lukaszkalnik/astronomy",
    );
  });
}

test("navigation works with the keyboard", async ({ page }) => {
  await page.goto("de/moon-path.html");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Astronomie im Alltag" })).toBeFocused();
  for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
  const sunset = page.getByRole("navigation").getByRole("link", { name: "Sonnenuntergang" });
  await expect(sunset).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/de\/sunset\.html$/);
  await page.getByRole("navigation").getByRole("link", { name: "Mondbahn" }).click();
  await expect(page).toHaveURL(/\/de\/moon-path\.html$/);
  await page.getByRole("link", { name: "Astronomie im Alltag" }).click();
  await expect(page).toHaveURL(/\/de\/$/);
  await expect(page.locator("h1")).toHaveText("Sonne, Erde, Mond in 3D");
});

test("nav links are touch-sized and fit at 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("pl/sunset.html");
  for (const link of await page.locator(".site-header a").all()) {
    const box = await link.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(360);
  }
});

/**
 * Task 0009 (security re-check from 0016): every generated page has the CSP
 * <meta>, loads without CSP violations and requests only its own origin.
 */
const ALL_PAGES = [
  ...["de", "en", "fr", "pl"].flatMap((lang) => [
    `${lang}/moon-path.html`,
    `${lang}/sunset.html`,
    `${lang}/`,
    `${lang}/privacy.html`,
  ]),
  "404.html",
  "index.html", // root: redirects to a language
] as const;

for (const path of ALL_PAGES) {
  test(`${path}: CSP meta, no violations, same-origin requests only`, async ({ page, baseURL }) => {
    const problems = trackProblems(page);
    const hosts = new Set<string>();
    page.on("request", (req) => hosts.add(new URL(req.url()).host));
    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (e) => {
        console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`);
      });
    });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
      "content",
      /default-src 'self'; script-src 'self'; style-src 'self'/,
    );
    expect([...hosts]).toEqual([new URL(baseURL ?? "").host]);
    expectNoProblems(problems);
  });
}

/** Task 0009: every control is a touch target of at least 44 × 44 px. */
for (const path of ["pl/moon-path.html", "pl/sunset.html", "pl/", "pl/privacy.html"]) {
  test(`${path}: every control is at least 44 px in both directions`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const small = await page
      .locator(
        // Links count too (tasks 0017, 0047).
        "main button, main input, main select, main [tabindex='0'], main a",
      )
      .evaluateAll((els) =>
        els
          // Hidden controls (e.g. the orrery's "enlarge" switch off the surface view) are not targets.
          .filter((e) => e.checkVisibility())
          // A link inside a sentence (its parent holds more text) is exempt, as in WCAG 2.5.8;
          // a link on its own line is a target (task 0047).
          .filter(
            (e) =>
              e.tagName !== "A" ||
              (e.parentElement?.textContent?.trim() ?? "") === (e.textContent?.trim() ?? ""),
          )
          .map((e) => ({ id: e.id || e.textContent, r: e.getBoundingClientRect() }))
          .filter(({ r }) => r.width < 44 || r.height < 44)
          .map(({ id, r }) => `${id ?? "?"}: ${Math.round(r.width)}×${Math.round(r.height)}`),
      );
    expect(small).toEqual([]);
  });
}

/**
 * Task 0047: no link in the content leads back to the page it is on (e.g. a stale "./" after
 * 0044). Navs (the privacy page's language list) may name the current page.
 */
for (const path of ["pl/moon-path.html", "pl/sunset.html", "pl/", "pl/privacy.html"]) {
  test(`${path}: no content link points to the page itself`, async ({ page }) => {
    await page.goto(path);
    const self = await page.locator("main a[href]:not(nav a)").evaluateAll((els) =>
      els
        .map((e) => new URL((e as HTMLAnchorElement).href))
        .filter((u) => u.pathname === location.pathname && !u.hash)
        .map((u) => u.href),
    );
    expect(self).toEqual([]);
  });
}
