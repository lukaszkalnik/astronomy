import { expect, test } from "@playwright/test";
import { expectNoProblems, trackProblems } from "./helpers";

/** Task 0008: shared header with the navigation of all explainers, shared footer. */
const PAGES = [
  { path: "", nav: "Mondbahn", ready: "#sky *" },
  { path: "sunset.html", nav: "Sonnenuntergang", ready: "#durSel" },
] as const;

for (const p of PAGES) {
  test(`${p.path || "index.html"}: header marks the current page, footer links the source`, async ({
    page,
  }) => {
    await page.goto(`de/${p.path}`);
    const nav = page.getByRole("navigation", { name: "Erklärstücke" });
    await expect(nav.getByRole("link")).toHaveText(["Mondbahn", "Sonnenuntergang"]);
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

  test(`${p.path || "index.html"}: no third-party requests, no CSP violations`, async ({
    page,
    baseURL,
  }) => {
    const problems = trackProblems(page);
    const hosts = new Set<string>();
    page.on("request", (req) => hosts.add(new URL(req.url()).host));
    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (e) => {
        console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`);
      });
    });
    await page.goto(`de/${p.path}`);
    await expect(page.locator(p.ready).first()).toBeAttached();
    await page.evaluate(() => document.fonts.ready);
    expect([...hosts]).toEqual([new URL(baseURL ?? "").host]);
    expectNoProblems(problems);
  });
}

test("navigation works with the keyboard", async ({ page }) => {
  await page.goto("de/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Astronomie im Alltag" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const sunset = page.getByRole("navigation").getByRole("link", { name: "Sonnenuntergang" });
  await expect(sunset).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/de\/sunset\.html$/);
  await page.getByRole("navigation").getByRole("link", { name: "Mondbahn" }).click();
  await expect(page).toHaveURL(/\/de\/$/);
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
