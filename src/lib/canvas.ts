/** Canvas 2D helpers shared by pages. */

/** Device pixel ratios above this are not worth the extra pixels. */
const MAX_DPR = 2;

export interface FittedCanvas {
  ctx: CanvasRenderingContext2D;
  /** Size in CSS pixels. */
  w: number;
  h: number;
}

/**
 * Resize the canvas backing store to its CSS size × device pixel ratio
 * (capped at 2) and scale the context so drawing uses CSS pixels.
 */
export function fitCanvas(canvas: HTMLCanvasElement): FittedCanvas {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context not available");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: rect.width, h: rect.height };
}

/** Set the context font to the figure label face (Inter, as the other pages' figure labels) at `px` CSS pixels. */
export function setLabelFont(ctx: CanvasRenderingContext2D, px: number, weight = 400): void {
  ctx.font = `${weight} ${px}px Inter, sans-serif`;
}

/**
 * Set the label font so `text` fits into `maxWidth` CSS pixels: shrink from
 * `px` down to `minPx`, then cut the text with "…". Returns the text to draw.
 * Labels are translated (task 0014), so their length is not known in advance.
 */
export function fitLabelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  px: number,
  weight = 400,
  minPx = px * 0.8,
): string {
  for (let size = px; size >= minPx; size -= 0.5) {
    setLabelFont(ctx, size, weight);
    if (ctx.measureText(text).width <= maxWidth) return text;
  }
  setLabelFont(ctx, minPx, weight);
  const chars = [...text];
  while (chars.length > 1 && ctx.measureText(`${chars.join("").trimEnd()}…`).width > maxWidth) {
    chars.pop();
  }
  return `${chars.join("").trimEnd()}…`;
}

/** Full circle for `ctx.arc`. */
export const FULL_CIRCLE = Math.PI * 2;

/**
 * Like {@link fitLabelText}, but a text that does not fit on one line even at
 * `minPx` is broken into two lines (at " · " if present, else at the space
 * nearest the middle), both drawn at the same size. Lines that still do not
 * fit are cut with "…". Leaves the context font set to the chosen size.
 */
export function fitLabelLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  px: number,
  weight = 400,
  minPx = px * 0.8,
): string[] {
  const fits = (lines: string[]): boolean =>
    lines.every((l) => ctx.measureText(l).width <= maxWidth);
  for (let size = px; size >= minPx; size -= 0.5) {
    setLabelFont(ctx, size, weight);
    if (fits([text])) return [text];
  }
  const lines = splitInTwo(text);
  if (lines.length === 1) return [fitLabelText(ctx, text, maxWidth, px, weight, minPx)];
  for (let size = px; size >= minPx; size -= 0.5) {
    setLabelFont(ctx, size, weight);
    if (fits(lines)) return lines;
  }
  const cut = lines.map((l) => fitLabelText(ctx, l, maxWidth, minPx, weight, minPx));
  setLabelFont(ctx, minPx, weight);
  return cut;
}

const LINE_SEPARATOR = " · ";

function splitInTwo(text: string): string[] {
  const sep = text.indexOf(LINE_SEPARATOR);
  if (sep >= 0) return [text.slice(0, sep), text.slice(sep + LINE_SEPARATOR.length)];
  const mid = text.length / 2;
  let best = -1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  }
  return best < 0 ? [text] : [text.slice(0, best), text.slice(best + 1)];
}
