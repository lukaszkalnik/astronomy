import { afterEach, describe, expect, it, vi } from "vitest";
import { fitCanvas, fitLabelLines, fitLabelText, setLabelFont } from "./canvas";

function fakeCanvas(width: number, height: number) {
  const ctx = { setTransform: vi.fn(), font: "" };
  const canvas = {
    width: 0,
    height: 0,
    getBoundingClientRect: () => ({ width, height }),
    getContext: () => ctx,
  };
  return { canvas: canvas as unknown as HTMLCanvasElement, ctx };
}

afterEach(() => vi.unstubAllGlobals());

describe("fitCanvas", () => {
  it("scales the backing store by the device pixel ratio, capped at 2", () => {
    vi.stubGlobal("window", { devicePixelRatio: 3 });
    const { canvas, ctx } = fakeCanvas(100.4, 50);
    const fitted = fitCanvas(canvas);
    expect([canvas.width, canvas.height]).toEqual([201, 100]);
    expect(ctx.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);
    expect([fitted.w, fitted.h]).toEqual([100.4, 50]);
  });
  it("uses at least 1×1 pixels and DPR 1 when unknown", () => {
    vi.stubGlobal("window", { devicePixelRatio: 0 });
    const { canvas, ctx } = fakeCanvas(0, 0);
    fitCanvas(canvas);
    expect([canvas.width, canvas.height]).toEqual([1, 1]);
    expect(ctx.setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
  });
  it("throws without a 2D context", () => {
    vi.stubGlobal("window", { devicePixelRatio: 1 });
    const canvas = {
      getBoundingClientRect: () => ({ width: 1, height: 1 }),
      getContext: () => null,
    } as unknown as HTMLCanvasElement;
    expect(() => fitCanvas(canvas)).toThrow(/2D context/);
  });
});

describe("setLabelFont", () => {
  it("builds the font shorthand", () => {
    const ctx = { font: "" } as CanvasRenderingContext2D;
    setLabelFont(ctx, 9.5, 500);
    expect(ctx.font).toBe("500 9.5px Inter, sans-serif");
    setLabelFont(ctx, 10);
    expect(ctx.font).toBe("400 10px Inter, sans-serif");
  });
});

/** Fake metrics: every character is 0.6 em wide. */
function fixedWidthCtx() {
  const ctx = {
    font: "",
    measureText(text: string) {
      const px = Number(/ ([\d.]+)px/.exec(ctx.font)?.[1]);
      return { width: [...text].length * px * 0.6 };
    },
  };
  return ctx as unknown as CanvasRenderingContext2D & { font: string };
}

describe("fitLabelText", () => {
  it("keeps the size when the text fits", () => {
    const ctx = fixedWidthCtx();
    expect(fitLabelText(ctx, "HIMMELSACHSE", 100, 10, 500)).toBe("HIMMELSACHSE");
    expect(ctx.font).toBe("500 10px Inter, sans-serif");
  });

  it("shrinks the font down to the minimum size", () => {
    const ctx = fixedWidthCtx();
    // 20 chars × 0.6 em: fits at 9 px (108 px), not at 10 px (120 px).
    expect(fitLabelText(ctx, "x".repeat(20), 110, 10)).toBe("x".repeat(20));
    expect(ctx.font).toBe("400 9px Inter, sans-serif");
  });

  it("cuts the text with an ellipsis when even the minimum size is too wide", () => {
    const ctx = fixedWidthCtx();
    // Minimum 8 px → 4.8 px per char → 10 chars in 48 px, including "…".
    const out = fitLabelText(ctx, "Bildbreite ≈ 6° am Horizont", 48, 10);
    expect(out).toBe("Bildbreit…");
    expect(ctx.font).toBe("400 8px Inter, sans-serif");
  });
});

describe("fitLabelLines", () => {
  it("keeps one line when it fits at some size down to the minimum", () => {
    const ctx = fixedWidthCtx();
    // 20 chars: 108 px at 9 px.
    expect(fitLabelLines(ctx, "x".repeat(20), 110, 10)).toEqual(["x".repeat(20)]);
    expect(ctx.font).toBe("400 9px Inter, sans-serif");
  });

  it("breaks at ' · ' into two lines at the largest size that fits both", () => {
    const ctx = fixedWidthCtx();
    // 31 chars do not fit 80 px at 8 px; "LUPA KĄTA γ" (11) and the rest (16) do at 8 px.
    const lines = fitLabelLines(ctx, "LUPA KĄTA γ · PRAWDZIWY KSZTAŁT", 80, 10, 500, 7.5);
    expect(lines).toEqual(["LUPA KĄTA γ", "PRAWDZIWY KSZTAŁT"]);
    expect(ctx.font).toBe("500 7.5px Inter, sans-serif");
  });

  it("breaks at the space nearest the middle without a separator", () => {
    const ctx = fixedWidthCtx();
    expect(fitLabelLines(ctx, "aaaa bb cccc", 45, 10)).toEqual(["aaaa bb", "cccc"]);
  });

  it("cuts lines that still do not fit, and single words, with an ellipsis", () => {
    const ctx = fixedWidthCtx();
    expect(fitLabelLines(ctx, "aaaaaaaaaa bbbbbbbbbb", 30, 10)).toEqual(["aaaaa…", "bbbbb…"]);
    expect(ctx.font).toBe("400 8px Inter, sans-serif");
    expect(fitLabelLines(ctx, "x".repeat(20), 30, 10)).toEqual(["xxxxx…"]);
  });
});
