import { expect, test, type Page } from "@playwright/test";
import {
  canvasData,
  expectNoHorizontalScrollAt360,
  expectNoProblems,
  isCanvasDrawn,
  trackProblems,
} from "./helpers";

const CANVASES = ["#sky", "#orbit", "#horizon"] as const;

/**
 * Fake clock paused before load: requestAnimationFrame only ticks when the
 * test advances time with `page.clock.runFor` (install alone runs in real time).
 */
async function pauseClock(page: Page): Promise<void> {
  await page.clock.install({ time: new Date("2026-06-21T12:00:00+02:00") });
  await page.clock.pauseAt(new Date("2026-06-21T12:00:01+02:00"));
}

async function expectCanvasesDrawn(page: Page): Promise<void> {
  for (const sel of CANVASES) {
    await expect.poll(() => isCanvasDrawn(page, sel), { message: `${sel} is blank` }).toBe(true);
  }
}

test("loads without errors and draws every canvas", async ({ page }) => {
  const problems = trackProblems(page);
  await pauseClock(page);
  await page.goto("de/sunset.html");
  await page.clock.runFor(200);
  await expect(page.locator("h1")).toContainText("die Bahn wird flacher");
  await expect(page.locator("#durSel")).toHaveText(/^\d+,\d{2} min$/);
  await expectCanvasesDrawn(page);
  expectNoProblems(problems);
});

test("no horizontal scroll at 360 px", async ({ page }) => {
  await page.goto("de/sunset.html");
  await expectNoHorizontalScrollAt360(page);
  await expectCanvasesDrawn(page);
});

test("latitude slider changes the shown duration", async ({ page }) => {
  const problems = trackProblems(page);
  await page.goto("de/sunset.html");
  const durSel = page.locator("#durSel");
  await expect(durSel).toHaveText(/min$/);
  const before = await durSel.textContent();

  await page.locator("#lat").fill("20");
  await expect(page.locator("#latVal")).toHaveText("20,0° N");
  await expect(durSel).toHaveText(/min$/);
  await expect(durSel).not.toHaveText(before ?? "");

  await page.getByRole("button", { name: "Tromsø" }).click();
  await expect(page.locator("#latVal")).toHaveText("69,7° N");
  expectNoProblems(problems);
});

test("polar states: midnight sun and polar night", async ({ page }) => {
  await page.goto("de/sunset.html");
  await page.locator("#lat").fill("70");
  await page.getByRole("button", { name: "Sommersonnenwende" }).click();
  await expect(page.locator("#warn")).toHaveClass(/\bon\b/);
  await expect(page.locator("#warn")).toContainText("Mitternachtssonne");
  await expect(page.locator("#factor")).toHaveText("∞");

  await page.getByRole("button", { name: "Wintersonnenwende" }).click();
  await expect(page.locator("#warn")).toContainText("Polarnacht");

  await page.getByRole("button", { name: "Frühlingspunkt" }).click();
  await expect(page.locator("#warn")).not.toHaveClass(/\bon\b/);
  await expect(page.locator("#durSel")).toHaveText(/min$/);
});

test("play/pause toggles the animation", async ({ page }) => {
  await pauseClock(page);
  await page.goto("de/sunset.html");
  const play = page.locator("#play");
  const clock = page.locator("#clock");
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await expect(play).toHaveText("Pause");

  // Running: the race clock advances (≈ 0.9 min per second).
  await page.clock.runFor(2000);
  await expect(clock).not.toHaveText("0,00 min");

  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "false");
  await expect(play).toHaveText("Abspielen");
  const paused = await clock.textContent();
  const sky = await canvasData(page, "#sky");
  await page.clock.runFor(2000);
  await expect(clock).toHaveText(paused ?? "");
  // The rotation on the sphere has its own button (task 0033) and keeps going.
  expect(await canvasData(page, "#sky")).not.toBe(sky);

  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await page.clock.runFor(2000);
  await expect(clock).not.toHaveText(paused ?? "");
});

test("zoom: slider and buttons fly between the Earth and the sky (task 0031)", async ({ page }) => {
  const problems = trackProblems(page);
  await pauseClock(page);
  await page.goto("de/sunset.html");
  await page.locator("#spin").click(); // stop the suns, so only the zoom changes the sky
  await page.clock.runFor(100);
  const zoom = page.locator("#zoom");
  await expect(zoom).toHaveValue("100");
  const sky = await canvasData(page, "#sky");

  await zoom.fill("0");
  expect(await canvasData(page, "#sky")).not.toBe(sky);
  const earth = await canvasData(page, "#sky");

  // "Dein Himmel" flies back step by step; the slider follows.
  await page.getByRole("button", { name: "Dein Himmel" }).click();
  await page.clock.runFor(300);
  const mid = Number(await zoom.inputValue());
  expect(mid).toBeGreaterThan(0);
  expect(mid).toBeLessThan(100);
  await page.clock.runFor(4000);
  await expect(zoom).toHaveValue("100");
  expect(await canvasData(page, "#sky")).toBe(sky);

  await page.getByRole("button", { name: "Erde im All" }).click();
  await page.clock.runFor(4000);
  await expect(zoom).toHaveValue("0");
  expect(await canvasData(page, "#sky")).toBe(earth);
  await expect(page.locator("#sky")).toHaveAttribute("aria-label", /Erde im All/);
  expectNoProblems(problems);
});

/** Angle between path and horizon as drawn on the sky canvas (task 0032), degrees. */
async function screenAngle(page: Page): Promise<number> {
  return Number(await page.locator("#sky").getAttribute("data-screen-angle-deg"));
}

/** True crossing angle γ from the readout ("32,1°"). */
async function gamma(page: Page): Promise<number> {
  const text = (await page.locator("#gam").textContent()) ?? "";
  return Number(text.replace("°", "").replace(",", "."));
}

test("face the sunset point: the camera turns until the angle on screen is γ (task 0032)", async ({
  page,
}) => {
  const problems = trackProblems(page);
  await pauseClock(page);
  await page.goto("de/sunset.html");
  await page.locator("#spin").click(); // stop the suns, so only the camera changes the sky
  await page.clock.runFor(100);
  const face = page.getByRole("button", { name: "Blick zum Untergangspunkt" });
  await expect(face).toHaveAttribute("aria-pressed", "false");
  const sky = await canvasData(page, "#sky");
  const g = await gamma(page);
  expect(Math.abs((await screenAngle(page)) - g)).toBeGreaterThan(5); // seen at a slant

  await face.click();
  await expect(face).toHaveAttribute("aria-pressed", "true");
  await page.clock.runFor(150);
  expect(await canvasData(page, "#sky")).not.toBe(sky); // turning
  await page.clock.runFor(4000);
  expect(Math.abs((await screenAngle(page)) - g)).toBeLessThanOrEqual(0.5);

  // Other seasons and latitudes: the view follows the setting point.
  for (const [lat, season] of [
    ["0", "Wintersonnenwende"],
    ["69.5", "Frühlingspunkt"],
  ] as const) {
    await page.locator("#lat").fill(lat);
    await page.getByRole("button", { name: season }).click();
    await page.clock.runFor(100);
    expect(Math.abs((await screenAngle(page)) - (await gamma(page)))).toBeLessThanOrEqual(0.5);
  }

  // Second press returns to the free camera.
  await page.locator("#lat").fill("51");
  await page.getByRole("button", { name: "Sommersonnenwende" }).click();
  await face.click();
  await expect(face).toHaveAttribute("aria-pressed", "false");
  await page.clock.runFor(4000);
  expect(await canvasData(page, "#sky")).toBe(sky);
  expectNoProblems(problems);
});

test("face the sunset point: disabled without a sunset, keyboard operable (task 0032)", async ({
  page,
}) => {
  await pauseClock(page);
  await page.goto("de/sunset.html");
  const face = page.locator("#faceSet");
  await expect(face).toHaveAttribute("aria-describedby", "warn");
  await face.focus();
  await page.keyboard.press("Enter");
  await expect(face).toHaveAttribute("aria-pressed", "true");
  await page.clock.runFor(4000);

  // Midnight sun: nothing to face – disabled, the warning gives the reason.
  await page.locator("#lat").fill("70");
  await expect(face).toBeDisabled();
  await expect(face).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#warn")).toContainText("Mitternachtssonne");

  // Back below the polar circle the face view returns.
  await page.locator("#lat").fill("51");
  await expect(face).toBeEnabled();
  await expect(face).toHaveAttribute("aria-pressed", "true");
  expect(Math.abs((await screenAngle(page)) - (await gamma(page)))).toBeLessThanOrEqual(0.5);
});

test("rotation pauses and continues without touching the race (task 0033)", async ({ page }) => {
  await pauseClock(page);
  await page.goto("de/sunset.html");
  const spin = page.locator("#spin");
  const clock = page.locator("#clock");
  await expect(spin).toHaveAttribute("aria-pressed", "true");
  await expect(spin).toHaveText("Drehung anhalten");

  await spin.click();
  await expect(spin).toHaveAttribute("aria-pressed", "false");
  await expect(spin).toHaveText("Drehung fortsetzen");
  await page.clock.runFor(100);
  const sky = await canvasData(page, "#sky");
  const race = await clock.textContent();
  await page.clock.runFor(2000);
  expect(await canvasData(page, "#sky")).toBe(sky); // the suns stand still …
  await expect(clock).not.toHaveText(race ?? ""); // … the race goes on

  await spin.click();
  await page.clock.runFor(500);
  expect(await canvasData(page, "#sky")).not.toBe(sky);
});

test("frame of reference: the Sun frame turns the Earth view, not 'Your sky' (task 0033)", async ({
  page,
}) => {
  const problems = trackProblems(page);
  await pauseClock(page);
  await page.goto("de/sunset.html");
  await page.locator("#spin").click();
  await page.locator("#play").click();
  await page.clock.runFor(100);
  const earthBtn = page.getByRole("button", { name: "Erde", exact: true });
  const sunBtn = page.getByRole("button", { name: "Sonne", exact: true });
  await expect(earthBtn).toHaveAttribute("aria-pressed", "true");
  await expect(sunBtn).toHaveAttribute("aria-pressed", "false");

  // "Your sky": the frame makes no difference.
  const sky = await canvasData(page, "#sky");
  await sunBtn.click();
  await expect(sunBtn).toHaveAttribute("aria-pressed", "true");
  await expect(earthBtn).toHaveAttribute("aria-pressed", "false");
  await page.clock.runFor(4000);
  expect(await canvasData(page, "#sky")).toBe(sky);

  // Earth view: the frames differ (the default hour angle is not local noon).
  await page.locator("#zoom").fill("0");
  const sunView = await canvasData(page, "#sky");
  await earthBtn.click();
  await page.clock.runFor(4000);
  expect(await canvasData(page, "#sky")).not.toBe(sunView);
  expectNoProblems(problems);
});

test("Sun frame: dragging tilts about the sunlight, the Earth frame keeps its camera (task 0034)", async ({
  page,
}) => {
  const problems = trackProblems(page);
  await pauseClock(page);
  await page.goto("de/sunset.html");
  await page.locator("#spin").click();
  await page.locator("#play").click();
  await page.locator("#zoom").fill("0");
  await page.clock.runFor(100);
  const earthView = await canvasData(page, "#sky");

  await page.getByRole("button", { name: "Sonne", exact: true }).click();
  await page.clock.runFor(4000);
  const sunView = await canvasData(page, "#sky");
  const box = await page.locator("#sky").boundingBox();
  if (!box) throw new Error("no sky canvas");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y - 60, { steps: 4 });
  await page.mouse.up();
  await page.clock.runFor(100);
  expect(await canvasData(page, "#sky")).not.toBe(sunView);

  // The tilt belongs to the Sun frame: back in the Earth frame nothing moved.
  await page.getByRole("button", { name: "Erde", exact: true }).click();
  await page.clock.runFor(4000);
  expect(await canvasData(page, "#sky")).toBe(earthView);
  expectNoProblems(problems);
});

test.describe("with prefers-reduced-motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("face the sunset point jumps without animation (task 0032)", async ({ page }) => {
    await pauseClock(page);
    await page.goto("de/sunset.html");
    await page.clock.runFor(100);
    await page.getByRole("button", { name: "Blick zum Untergangspunkt" }).click();
    expect(Math.abs((await screenAngle(page)) - (await gamma(page)))).toBeLessThanOrEqual(0.5);
  });

  test("rotation is paused and the frame switch jumps (task 0033)", async ({ page }) => {
    await pauseClock(page);
    await page.goto("de/sunset.html");
    await expect(page.locator("#spin")).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#spin")).toHaveText("Drehung fortsetzen");
    await page.locator("#zoom").fill("0");
    await page.clock.runFor(100);
    const earth = await canvasData(page, "#sky");
    await page.getByRole("button", { name: "Sonne", exact: true }).click();
    const sun = await canvasData(page, "#sky");
    expect(sun).not.toBe(earth);
    await page.clock.runFor(3000);
    expect(await canvasData(page, "#sky")).toBe(sun); // no further turning
  });

  test("zoom buttons jump without animation", async ({ page }) => {
    await pauseClock(page);
    await page.goto("de/sunset.html");
    await page.getByRole("button", { name: "Erde im All" }).click();
    await expect(page.locator("#zoom")).toHaveValue("0");
  });

  test("nothing autoplays", async ({ page }) => {
    await pauseClock(page);
    await page.goto("de/sunset.html");
    const play = page.locator("#play");
    await expect(play).toHaveAttribute("aria-pressed", "false");
    await expect(play).toHaveText("Abspielen");

    await page.clock.runFor(200);
    const sky = await canvasData(page, "#sky");
    const horizon = await canvasData(page, "#horizon");
    await page.clock.runFor(3000);
    await expect(page.locator("#clock")).toHaveText("0,00 min");
    expect(await canvasData(page, "#sky")).toBe(sky);
    expect(await canvasData(page, "#horizon")).toBe(horizon);
  });
});

test("season chips mark the chosen orbit position (only that one)", async ({ page }) => {
  await page.goto("de/sunset.html");
  const chips = page.locator("#seasonChips .chip");
  // Start: June solstice (λ = 90°).
  await expect(page.locator("#seasonChips .chip[aria-pressed='true']")).toHaveText(
    "Sommersonnenwende",
  );
  for (const [name, decl] of [
    ["Wintersonnenwende", "δ = -23,4°"],
    ["Frühlingspunkt", "δ = 0,0°"],
    ["Herbstpunkt", "δ = 0,0°"],
    ["Sommersonnenwende", "δ = 23,4°"],
  ] as const) {
    await chips.filter({ hasText: name }).click();
    await expect(page.locator("#seasonChips .chip[aria-pressed='true']")).toHaveText(name);
    await expect(page.locator("#dLabel")).toHaveText(decl);
  }
});

test.describe("keyboard alternatives to dragging (task 0009)", () => {
  test.use({ reducedMotion: "reduce" });

  test("the orbit figure is a slider: arrow, Page and Home keys move the Earth", async ({
    page,
  }) => {
    await page.goto("de/sunset.html");
    const orbit = page.getByRole("slider", { name: /Erdbahn um die Sonne/ });
    await expect(orbit).toHaveAttribute("aria-valuenow", "90");
    await expect(orbit).toHaveAttribute("aria-valuetext", /λ = 90°, Deklination δ = 23,4°$/);
    await orbit.focus();
    await page.keyboard.press("ArrowRight");
    await expect(orbit).toHaveAttribute("aria-valuenow", "95");
    await page.keyboard.press("PageUp");
    await expect(orbit).toHaveAttribute("aria-valuenow", "120"); // Page keys snap to whole months (30°)
    await page.keyboard.press("Home");
    await expect(orbit).toHaveAttribute("aria-valuenow", "0");
    await expect(page.locator("#seasonChips .chip[aria-pressed='true']")).toHaveText(
      "Frühlingspunkt",
    );
    await expect(page).toHaveURL(/day=/); // a keyboard change is a user change
  });

  test("arrow keys turn the focused sky figure without scrolling the page", async ({ page }) => {
    await pauseClock(page);
    await page.goto("de/sunset.html");
    await page.clock.runFor(100);
    const sky = page.locator("#sky");
    await sky.focus();
    const before = await canvasData(page, "#sky");
    const scrollY = await page.evaluate(() => window.scrollY);
    await page.keyboard.press("ArrowDown");
    expect(await canvasData(page, "#sky")).not.toBe(before);
    await page.keyboard.press("ArrowUp");
    expect(await canvasData(page, "#sky")).toBe(before); // undone by the opposite key
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);
  });
});
