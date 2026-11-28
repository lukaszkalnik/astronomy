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

/** Set the context font to IBM Plex Mono at `px` CSS pixels. */
export function setMonoFont(ctx: CanvasRenderingContext2D, px: number, weight = 400): void {
  ctx.font = `${weight} ${px}px 'IBM Plex Mono', monospace`;
}

/**
 * Set the mono font so `text` fits into `maxWidth` CSS pixels: shrink from
 * `px` down to `minPx`, then cut the text with "…". Returns the text to draw.
 * Labels are translated (task 0014), so their length is not known in advance.
 */
export function fitMonoText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  px: number,
  weight = 400,
  minPx = px * 0.8,
): string {
  for (let size = px; size >= minPx; size -= 0.5) {
    setMonoFont(ctx, size, weight);
    if (ctx.measureText(text).width <= maxWidth) return text;
  }
  setMonoFont(ctx, minPx, weight);
  const chars = [...text];
  while (chars.length > 1 && ctx.measureText(`${chars.join("").trimEnd()}…`).width > maxWidth) {
    chars.pop();
  }
  return `${chars.join("").trimEnd()}…`;
}

/** Full circle for `ctx.arc`. */
export const FULL_CIRCLE = Math.PI * 2;
