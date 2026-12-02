import { expect, test } from "@playwright/test";
import { contactEmail, CONTROLLER_NAME } from "../../src/content/contact";
import { expectNoProblems, trackProblems } from "./helpers";

/** Task 0017: privacy policy, footer links on every page, spam-safe contact e-mail. */
const LANGS = ["de", "en", "fr", "pl"] as const;

test("no file the privacy page loads contains the e-mail in clear (req. 3a)", async ({ page }) => {
  const bodies: Promise<string>[] = [];
  page.on("response", (res) => {
    if (/\.(html|js|css)$|\/$/.test(new URL(res.url()).pathname)) bodies.push(res.text());
  });
  await page.goto("de/privacy.html");
  await page.waitForLoadState("networkidle");
  const texts = await Promise.all(bodies);
  expect(texts.length).toBeGreaterThan(2);
  for (const t of texts) expect(t).not.toContain(contactEmail());
  // …while the page itself shows it, assembled in the browser.
  await expect(page.locator("#contactEmail a")).toHaveText(contactEmail());
});

for (const lang of LANGS) {
  test(`${lang}/privacy.html names the controller with a working e-mail link`, async ({ page }) => {
    const problems = trackProblems(page);
    await page.goto(`${lang}/privacy.html`);
    await expect(page.locator("main address").first()).toContainText(CONTROLLER_NAME);
    const mail = page.locator("#contactEmail a");
    await expect(mail).toHaveAttribute("href", `mailto:${contactEmail()}`);
    await expect(mail).toHaveText(contactEmail());
    await expect(page.locator("main h2")).toHaveCount(8);
    expectNoProblems(problems);
  });
}

test("without JavaScript the e-mail is a readable stand-in", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("de/privacy.html");
  await expect(page.locator("#contactEmail")).toHaveText(/ \[at\] gmail \[dot\] com$/);
  await expect(page.locator("#contactEmail a")).toHaveCount(0);
  await context.close();
});

for (const path of ["de/", "de/sunset.html", "de/orrery.html"]) {
  test(`${path || "de/"}: footer links the privacy policy`, async ({ page }) => {
    await page.goto(path);
    await page.getByRole("contentinfo").getByRole("link", { name: "Datenschutz" }).click();
    await expect(page).toHaveURL(/\/de\/privacy\.html$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Datenschutzerklärung");
    await expect(
      page.getByRole("contentinfo").getByRole("link", { name: "Datenschutz" }),
    ).toHaveAttribute("aria-current", "page");
  });
}

test("the language links switch between the translations", async ({ page }) => {
  await page.goto("de/privacy.html");
  await page
    .getByRole("navigation", { name: /anderen Sprachen/ })
    .getByRole("link", { name: "Polski" })
    .click();
  await expect(page).toHaveURL(/\/pl\/privacy\.html$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Polityka prywatności");
});
