/** Compass letters on the horizon of the slope figure (task 0049). */

import { setMonoFont } from "../../../lib/canvas";
import type { Rect } from "../../../lib/labelLayout";
import type { Text } from "../i18n";
import { P, type View } from "./skyParts";
import { middleTextRect } from "./skyLabels";

const COMPASS_PX = 10.5;
/** Compass letters closer than this on screen (seen along the line of sight) are hidden. */
const COMPASS_MERGE_PX = 18;

export /** N, E, S, W on the horizon; West (where the Sun sets) highlighted. Letters seen end-on are hidden. */
function drawCompass(v: View, tx: Text, taken: Rect[]): void {
  const { ctx, c } = v;
  const dirs = [
    ["compassN", [0, 1.12, 0]],
    ["compassS", [0, -1.12, 0]],
    ["compassE", [1.12, 0, 0]],
    ["compassW", [-1.12, 0, 0]],
  ] as const;
  const at = dirs.map(([, q]) => P(v, q));
  setMonoFont(ctx, COMPASS_PX, 500);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  dirs.forEach(([key], i) => {
    const p = at[i];
    const opposite = at[i ^ 1];
    if (!p) return;
    if (opposite && Math.hypot(p[0] - opposite[0], p[1] - opposite[1]) < COMPASS_MERGE_PX) return;
    const text = tx.t(key);
    taken.push(middleTextRect(p[0], p[1], ctx.measureText(text).width, COMPASS_PX));
    ctx.fillStyle = key === "compassW" ? c.brass : c.dim;
    ctx.fillText(text, p[0], p[1]);
  });
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}
