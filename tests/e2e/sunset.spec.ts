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

test("play/pause toggles the race; the slope figure stays still while idle", async ({ page }) => {
  await pauseClock(page);
  await page.goto("de/sunset.html");
  const play = page.locator("#play");
  const clock = page.locator("#clock");
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await expect(play).toHaveText("Pause");
  await page.clock.runFor(100);
  const sky = await canvasData(page, "#sky");

  // Running: the race clock advances (≈ 0.9 min per second).
  await page.clock.runFor(2000);
  await expect(clock).not.toHaveText("0,00 min");
  // No animation in the slope figure while nobody touches it (task 0049).
  expect(await canvasData(page, "#sky")).toBe(sky);

  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "false");
  await expect(play).toHaveText("Abspielen");
  const paused = await clock.textContent();
  await page.clock.runFor(2000);
  await expect(clock).toHaveText(paused ?? "");

  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await page.clock.runFor(2000);
  await expect(clock).not.toHaveText(paused ?? "");
});

/** γ values read off the windows of the slope figure (task 0049), degrees. */
async function windowGammas(page: Page): Promise<number[]> {
  const raw = (await page.locator("#sky").getAttribute("data-window-gamma-deg")) ?? "";
  return raw.split(" ").filter(Boolean).map(Number);
}

/** True crossing angle γ from the readout ("32,1°"). */
async function gamma(page: Page): Promise<number> {
  const text = (await page.locator("#gam").textContent()) ?? "";
  return Number(text.replace("°", "").replace(",", "."));
}

test("camera control: side view → fly-in → observer view with γ on the windows (task 0049)", async ({
  page,
}) => {
  const problems = trackProblems(page);
  await page.goto("de/sunset.html");
  const view = page.getByRole("slider", { name: "Kamera" });
  await expect(view).toHaveValue("0");
  await expect(view).toHaveAttribute("aria-valuetext", /Seitenansicht/);
  await expect(page.locator("#sky")).toHaveAttribute("aria-label", /Ansicht: Seitenansicht/);
  const side = await canvasData(page, "#sky");
  expect(await windowGammas(page)).toEqual([]);

  await view.fill("45");
  await expect(view).toHaveAttribute("aria-valuetext", /Flug/);
  expect(await canvasData(page, "#sky")).not.toBe(side);

  await view.fill("100");
  await expect(view).toHaveAttribute("aria-valuetext", /Dein Blick/);
  // Both windows: the equinox path at 90° − φ, the selected day at γ of the readout.
  const [eq, sel] = await windowGammas(page);
  expect(Math.abs((eq ?? NaN) - (90 - 51))).toBeLessThanOrEqual(0.1);
  expect(Math.abs((sel ?? NaN) - (await gamma(page)))).toBeLessThanOrEqual(0.06);

  // Other latitudes and seasons follow live.
  for (const [lat, season] of [
    ["20", "Wintersonnenwende"],
    ["65", "Sommersonnenwende"],
  ] as const) {
    await page.locator("#lat").fill(lat);
    await page.getByRole("button", { name: season }).click();
    const gs = await windowGammas(page);
    expect(Math.abs((gs[1] ?? NaN) - (await gamma(page)))).toBeLessThanOrEqual(0.06);
  }
  expectNoProblems(problems);
});

/** Spot of each label of the slope figure: key → candidate id (`data-label-spots`, task 0052). */
async function labelSpots(page: Page): Promise<Map<string, string>> {
  const raw = (await page.locator("#sky").getAttribute("data-label-spots")) ?? "";
  return new Map(
    raw
      .split(" ")
      .filter(Boolean)
      .map((kv): [string, string] => {
        const [k = "", id = ""] = kv.split("=");
        return [k, id];
      }),
  );
}

test("labels keep their spots while the camera flies in (task 0052)", async ({ page }) => {
  await page.goto("fr/sunset.html");
  const moves = new Map<string, number>();
  const nudges = new Map<string, number>();
  let last = await labelSpots(page);
  expect(last.size).toBeGreaterThanOrEqual(4);
  for (let v = 1; v <= 100; v++) {
    await page.locator("#view").fill(String(v));
    const now = await labelSpots(page);
    for (const [key, id] of now) {
      const was = last.get(key);
      // A path label 8 or 18 px above its path: a change is a nudge (task 0054).
      const lane = (s: string): string | undefined => s.split("/")[2];
      if (
        was !== undefined &&
        key !== "horizon" &&
        lane(was) !== lane(id) &&
        Number(lane(was)) < 0 &&
        Number(lane(id)) < 0
      )
        nudges.set(key, (nudges.get(key) ?? 0) + 1);
      // A path label may slide along its path and the horizon label from one
      // azimuth to the next; a jump is a change of side (path: above / below,
      // ids "point/side/dy"; horizon: left / right of the view, odd / even ids).
      const where = (s: string): string =>
        key === "horizon" ? String(Number(s) % 2) : String(Number(s.split("/")[2]) < 0);
      if (was !== undefined && where(was) !== where(id)) moves.set(key, (moves.get(key) ?? 0) + 1);
    }
    last = now;
  }
  // Before task 0052 each of them jumped several times; now at most once
  // each when its side fills up (e.g. the selected day's label moving down to
  // the crossing as the windows appear).
  for (const key of ["horizon", "equator", "selDay"]) {
    expect(moves.get(key) ?? 0, key).toBeLessThanOrEqual(2);
    // Before task 0054 the path labels nudged up and down up to 13 times.
    expect(nudges.get(key) ?? 0, `${key} nudges`).toBeLessThanOrEqual(2);
  }
});

test("labels keep their spots while the latitude slider is dragged, fresh after it (task 0054)", async ({
  page,
}) => {
  await page.goto("de/sunset.html?view=1");
  await page.evaluate(() => document.fonts.ready);
  const lat = page.locator("#lat");
  await lat.scrollIntoViewIfNeeded();
  const box = await lat.boundingBox();
  if (!box) throw new Error("no latitude slider");
  const y = box.y + box.height / 2;
  const at = (deg: number): number => box.x + (box.width * deg) / 72;
  await page.mouse.move(at(40), y);
  await page.mouse.down();
  let last = await labelSpots(page);
  let jumps = 0;
  for (let i = 1; i <= 30; i++) {
    await page.mouse.move(at(40 + (20 * i) / 30), y);
    const now = await labelSpots(page);
    // γ labels: round the arc (ids 0–7) or below the window (8–9) – a change between them is a jump.
    for (const key of ["gamma0", "gamma1"]) {
      const kind = (id: string | undefined): boolean | undefined =>
        id === undefined ? undefined : Number(id) >= 8 && Number(id) <= 9;
      const [was, is] = [kind(last.get(key)), kind(now.get(key))];
      if (was !== undefined && is !== undefined && was !== is) jumps++;
    }
    last = now;
  }
  // Placed afresh every step (before task 0054) they jumped back and forth many times;
  // kept, a γ label moves at most once when its spot fills up.
  expect(jumps).toBeLessThanOrEqual(2);
  await page.mouse.up();
  // Once the drag ends the labels are placed afresh: the same spots as on opening this state.
  const dragged = [...(await labelSpots(page))].join(" ");
  await page.goto(`de/sunset.html?view=1&lat=${await lat.inputValue()}`);
  await page.evaluate(() => document.fonts.ready);
  expect(dragged).toBe([...(await labelSpots(page))].join(" "));
});

test("label spots in a still state do not depend on the states drawn before (task 0055)", async ({
  page,
}) => {
  // Each path ends in the same state (70°, summer solstice, camera at the
  // start); only camera moves may carry spots over from earlier frames.
  const paths: ((p: Page) => Promise<void>)[] = [
    async (p) => {
      await p.locator("#lat").fill("70");
      await p.getByRole("button", { name: "Sommersonnenwende" }).click();
    },
    async (p) => {
      await p.getByRole("button", { name: "Sommersonnenwende" }).click();
      await p.locator("#lat").fill("70");
    },
    async (p) => {
      for (const lat of ["10", "30", "50", "60", "66"]) await p.locator("#lat").fill(lat);
      await p.getByRole("button", { name: "Wintersonnenwende" }).click();
      await p.locator("#lat").fill("70");
      await p.getByRole("button", { name: "Herbstpunkt" }).click();
      await p.getByRole("button", { name: "Sommersonnenwende" }).click();
    },
  ];
  const results: string[] = [];
  for (const path of paths) {
    await page.goto("de/sunset.html");
    await page.evaluate(() => document.fonts.ready);
    await path(page);
    results.push([...(await labelSpots(page))].map(([k, id]) => `${k}=${id}`).join(" "));
  }
  expect(results[1]).toBe(results[0]);
  expect(results[2]).toBe(results[0]);
});

test("camera control: dragging the figure sideways moves the slider; keys work (task 0049)", async ({
  page,
}) => {
  await page.goto("de/sunset.html");
  const view = page.locator("#view");
  const box = await page.locator("#sky").boundingBox();
  if (!box) throw new Error("no sky canvas");
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 20, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 20 + box.width / 2, y, { steps: 5 });
  await page.mouse.up();
  const v = Number(await view.inputValue());
  expect(v).toBeGreaterThan(40);
  expect(v).toBeLessThan(60);
  await expect(page).toHaveURL(/view=0\.[45]/);

  await view.focus();
  await page.keyboard.press("End");
  await expect(view).toHaveValue("100");
  await page.keyboard.press("ArrowLeft");
  await expect(view).toHaveValue("99");
});

test("polar day: the selected path has no crossing, the figure says so (task 0049)", async ({
  page,
}) => {
  await page.goto("de/sunset.html?view=1");
  await page.locator("#lat").fill("70");
  await page.getByRole("button", { name: "Sommersonnenwende" }).click();
  await expect(page.locator("#warn")).toContainText("Mitternachtssonne");
  // Only the equinox window is left.
  expect(await windowGammas(page)).toHaveLength(1);
  await expect(page.locator("#view")).toHaveAttribute("aria-valuetext", /Dein Blick/);
});

test.describe("with prefers-reduced-motion", () => {
  test.use({ reducedMotion: "reduce" });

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
});
