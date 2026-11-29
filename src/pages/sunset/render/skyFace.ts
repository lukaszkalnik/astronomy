/**
 * Marks of the "look at the sunset point" view (task 0032): the plane that
 * touches the sphere at the setting point and the angle as drawn on screen.
 */

import { normalize, type Vec3 } from "../../../lib/astro";
import { fitMonoText, setMonoFont } from "../../../lib/canvas";
import {
  bestCandidate,
  textRect,
  type Obstacles,
  type Pt,
  type Rect,
} from "../../../lib/labelLayout";
import {
  projectedAngleDeg,
  tangentSquare,
  TRUE_ANGLE_TOL_DEG,
  type SetPoint,
} from "../faceGeometry";
import type { Text } from "../i18n";
import type { Theme } from "../theme";
import type { Camera } from "./skyGeometry";
import { LABEL_PX } from "./skyLabels";
import { ARC_RADIUS } from "./skyMarks";

/** Half-size of the tangent square, in sphere radii (a bit larger than the angle arc). */
const SQUARE_HALF = 0.26;
const LABEL_WEIGHT = 500;
const GAP_PX = 6;

export interface FaceMarks {
  ctx: CanvasRenderingContext2D;
  P: (v: Vec3) => Pt;
  cam: Camera;
  c: Theme;
  tx: Text;
  w: number;
}

/** Screen outline of the tangent square, closed (first corner repeated). */
export function tangentOutline(sp: SetPoint, P: (v: Vec3) => Pt): Pt[] {
  const sq = tangentSquare(sp, SQUARE_HALF).map(P);
  return [...sq, sq[0] ?? [0, 0]];
}

/** Candidate label boxes round a point: right, left, above, below. */
function around([x, y]: Pt, tw: number, gap: number): Rect[] {
  return [
    textRect(x + gap, y + LABEL_PX * 0.35, tw, LABEL_PX),
    textRect(x - gap - tw, y + LABEL_PX * 0.35, tw, LABEL_PX),
    textRect(x - tw / 2, y - gap, tw, LABEL_PX),
    textRect(x - tw / 2, y + gap + LABEL_PX * 0.8, tw, LABEL_PX),
  ];
}

/**
 * Draw the tangent square (translucent, under the arc) and the two labels at
 * opacity `alpha`; the placed label boxes are added to `taken`.
 * `gammaDeg` is the true crossing angle, `col` the colour of the path.
 */
export function drawFaceMarks(
  m: FaceMarks,
  sp: SetPoint,
  gammaDeg: number,
  col: string,
  alpha: number,
  ob: Obstacles,
  taken: Rect[],
): void {
  const { ctx, P, cam, c, tx, w } = m;
  const sq = tangentSquare(sp, SQUARE_HALF).map(P);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  sq.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.fillStyle = c.alpha(c.ivory, 0.1);
  ctx.fill();
  ctx.strokeStyle = c.alpha(c.ivory, 0.55);
  ctx.lineWidth = 1;
  ctx.stroke();

  const obs: Obstacles = { ...ob, rects: taken };
  setMonoFont(ctx, LABEL_PX, LABEL_WEIGHT);
  const draw = (text: string, cands: Rect[], fill: string): void => {
    const rect = bestCandidate(cands, obs);
    if (!rect) return;
    taken.push(rect);
    ctx.fillStyle = fill;
    ctx.fillText(text, rect.x, rect.y + LABEL_PX * 0.8);
  };

  // Angle as drawn: next to the arc, on its bisector first.
  const screenDeg = projectedAngleDeg(cam, sp.tPath, sp.tHorizon);
  if (screenDeg !== undefined) {
    const value = tx.fmt.decimal(screenDeg, 1);
    const isTrue = Math.abs(screenDeg - gammaDeg) <= TRUE_ANGLE_TOL_DEG;
    const text = fitMonoText(
      ctx,
      tx.t(isTrue ? "skyOnScreenTrue" : "skyOnScreen", { angle: value }),
      w * 0.6,
      LABEL_PX,
      LABEL_WEIGHT,
    );
    const tw = ctx.measureText(text).width;
    const bis = normalize([
      sp.tPath[0] + sp.tHorizon[0],
      sp.tPath[1] + sp.tHorizon[1],
      sp.tPath[2] + sp.tHorizon[2],
    ]);
    const cands = [1.5, 2.4, 3.4].flatMap((k) => {
      const r = ARC_RADIUS * k;
      return around(
        P([sp.p0[0] + bis[0] * r, sp.p0[1] + bis[1] * r, sp.p0[2] + bis[2] * r]),
        tw,
        GAP_PX,
      );
    });
    draw(text, cands, col);
  }

  // Name of the plane: next to one of its corners.
  const name = fitMonoText(ctx, tx.t("skyTangentPlane"), w * 0.5, LABEL_PX, LABEL_WEIGHT);
  const nw = ctx.measureText(name).width;
  draw(
    name,
    sq.slice(0, 4).flatMap((p) => around(p, nw, GAP_PX)),
    c.alpha(c.ivory, 0.8),
  );
  ctx.restore();
}
