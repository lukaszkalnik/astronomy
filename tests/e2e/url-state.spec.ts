import { expect, test, type Page } from "@playwright/test";
import { expectNoProblems, trackProblems } from "./helpers";

/** Shareable state via URL parameters (task 0010). */

const NOW = new Date("2026-03-15T21:00:00+01:00");
const MALICIOUS =
  "?place=<img src=x onerror=alert(1)>&lat=1e999&lon=NaN&d=javascript:alert(1)&day=<script>";

/** Records every dialog (an injected `alert` would open one). */
function trackDialogs(page: Page): string[] {
  const dialogs: string[] = [];
  page.on("dialog", (d) => {
    dialogs.push(d.message());
    void d.dismiss();
  });
  return dialogs;
}

const search = (page: Page): string => new URL(page.url()).search;

test.describe("moon path", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(NOW);
  });

  test("opens in the state of the URL", async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto("de/moon-path.html?d=2026-12-15T20:00Z&place=north-cape");
    await expect(page.locator("#when")).toHaveText("Dienstag, 15. Dezember 2026, 21:00 Uhr");
    await expect(page.locator("#place option:checked")).toHaveText("Nordkap");
    await expect(page.locator("#latLbl")).toHaveText("71,2° Nord");
    await expect(page.locator("#timeLbl")).toHaveText("21:00");
    // Polar night at the North Cape in December.
    await expect(page.locator("#sunMax")).toHaveText(/^-/);

    // Time without a zone is the device's local time; coordinates instead of a place.
    await page.goto("de/moon-path.html?d=2026-07-01T06:30&lat=-33.5&lon=151.21");
    await expect(page.locator("#when")).toHaveText("Mittwoch, 1. Juli 2026, 06:30 Uhr");
    await expect(page.locator("#latLbl")).toHaveText("33,5° Süd");
    await expect(page.locator("#place")).toHaveValue("x");
    expectNoProblems(problems);
  });

  test("a shared location is not stored as one's own place", async ({ page }) => {
    await page.goto("de/moon-path.html?place=rome");
    await expect(page.locator("#latLbl")).toHaveText("41,9° Nord");
    expect(await page.evaluate(() => localStorage.getItem("site.location"))).toBeNull();
  });

  test("malicious values are ignored: defaults, nothing injected, no dialog", async ({ page }) => {
    const problems = trackProblems(page);
    const dialogs = trackDialogs(page);
    await page.goto(`de/moon-path.html${MALICIOUS}`);
    await expect(page.locator("#when")).toHaveText("Sonntag, 15. März 2026, 21:00 Uhr");
    await expect(page.locator("#latLbl")).toHaveText("50,9° Nord");
    await expect(page.locator("#place option:checked")).toHaveText("Köln");
    await expect(page.locator("img")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("onerror");
    expect(dialogs).toEqual([]);
    expectNoProblems(problems);
  });

  test("the address bar follows changes without new history entries", async ({ page }) => {
    await page.goto("de/moon-path.html");
    // Opening the page leaves the URL alone (it keeps showing "now").
    expect(search(page)).toBe("");
    const historyLength = await page.evaluate(() => history.length);

    await page.locator("#plus").click();
    await expect.poll(() => search(page)).toBe("?d=2026-03-16T20%3A00Z&place=cologne");
    await page.locator("#place").selectOption({ label: "Kairo" });
    await expect.poll(() => search(page)).toBe("?d=2026-03-16T20%3A00Z&place=cairo");
    await page.locator("#lat").fill("45");
    await expect.poll(() => search(page)).toBe("?d=2026-03-16T20%3A00Z&lat=45&lon=31.24");
    // "Jetzt" unpins the moment.
    await page.locator("#now").click();
    await expect.poll(() => search(page)).toBe("?lat=45&lon=31.24");
    expect(await page.evaluate(() => history.length)).toBe(historyLength);

    // Reloading restores the state from the address bar.
    await page.locator("#plus").click();
    await expect.poll(() => search(page)).toContain("d=");
    await page.reload();
    await expect(page.locator("#latLbl")).toHaveText("45,0° Nord");
    await expect(page.locator("#when")).toHaveText(/^Montag, 16\. März 2026/);
  });

  test("copy link puts the full state on the clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("de/moon-path.html");
    await page.locator("#share").click();
    await expect(page.locator("#shareStatus")).toHaveText(/^Link kopiert/);
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(new URL(copied).search).toBe("?d=2026-03-15T20%3A00Z&place=cologne");
    // The address bar shows the same link.
    expect(page.url()).toBe(copied);
  });

  test("copy link without a Clipboard API points to the address bar", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { value: undefined });
    });
    await page.goto("de/moon-path.html?place=quito");
    await page.locator("#share").click();
    await expect(page.locator("#shareStatus")).toHaveText(/Adresszeile/);
    expect(search(page)).toBe("?d=2026-03-15T20%3A00Z&place=quito");
  });
});

test.describe("sunset", () => {
  test("opens in the state of the URL", async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto("de/sunset.html?lat=69.7&day=355");
    await expect(page.locator("#latVal")).toHaveText("69,7° N");
    await expect(page.locator("#seasonChips .chip[aria-pressed='true']")).toHaveText(
      "Wintersonnenwende",
    );
    await expect(page.locator("#dLabel")).toHaveText("δ = -23,4°");
    await expect(page.locator("#warn")).toHaveText(/Polarnacht/);
    expectNoProblems(problems);
  });

  test("malicious values are ignored: defaults, nothing injected, no dialog", async ({ page }) => {
    const problems = trackProblems(page);
    const dialogs = trackDialogs(page);
    await page.goto(`de/sunset.html${MALICIOUS}`);
    await expect(page.locator("#latVal")).toHaveText("51,0° N");
    await expect(page.locator("#seasonChips .chip[aria-pressed='true']")).toHaveText(
      "Sommersonnenwende",
    );
    await expect(page.locator("img")).toHaveCount(0);
    expect(dialogs).toEqual([]);
    expectNoProblems(problems);
  });

  test("the address bar follows changes; copy link", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("de/sunset.html");
    expect(search(page)).toBe("");
    await page.locator("#seasonChips .chip", { hasText: "Frühlingspunkt" }).click();
    await expect.poll(() => search(page)).toBe("?lat=51&day=80");
    await page.locator(".chip[data-lat='59.3']").click();
    await expect.poll(() => search(page)).toBe("?lat=59.3&day=80");

    await page.reload();
    await expect(page.locator("#latVal")).toHaveText("59,3° N");
    await expect(page.locator("#seasonChips .chip[aria-pressed='true']")).toHaveText(
      "Frühlingspunkt",
    );

    await page.locator("#share").click();
    await expect(page.locator("#shareStatus")).toHaveText(/^Link kopiert/);
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(new URL(copied).search).toBe("?lat=59.3&day=80");
  });

  test("the camera of the slope figure goes into the link once moved (task 0049)", async ({
    page,
  }) => {
    await page.goto("de/sunset.html");
    await page.locator("#view").fill("75");
    await expect.poll(() => search(page)).toBe("?lat=51&day=171&view=0.75");
    await page.reload();
    await expect(page.locator("#view")).toHaveValue("75");
    await expect(page.locator("#view")).toHaveAttribute("aria-valuetext", /Dein Blick/);
    await page.goto("de/sunset.html?view=2");
    await expect(page.locator("#view")).toHaveValue("0");
    expect(search(page)).toBe("?view=2"); // opening a page never rewrites the address
  });
});

test.describe("orrery", () => {
  test.use({ reducedMotion: "reduce" });

  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(NOW);
  });

  test("opens at the moment of the URL and the address bar follows a chosen moment", async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await page.goto("de/?d=2026-12-15T20:00Z");
    await expect(page.locator("#whenTxt")).toHaveText("Dienstag, 15. Dezember 2026, 21:00");
    await page.locator("#time").fill("23:30");
    await expect.poll(() => search(page)).toBe("?d=2026-12-15T22%3A30Z");
    expectNoProblems(problems);
  });

  test("ignores malicious parameters and renders them inert", async ({ page }) => {
    const dialogs = trackDialogs(page);
    await page.goto(`de/${MALICIOUS}`);
    await expect(page.locator("#whenTxt")).toHaveText("Sonntag, 15. März 2026, 21:00");
    expect(dialogs).toEqual([]);
    await expect(page.locator("img")).toHaveCount(0);
  });
});
