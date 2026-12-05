// Polar geometry shared by radial charts (gauge, radial bar, donut…).
// Angles are in degrees, 0° points straight up and angles grow clockwise,
// so a half gauge runs from -90° (left) to 90° (right).

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const toRadians = (degrees) => ((degrees - 90) * Math.PI) / 180;

export function polarToCartesian(cx, cy, radius, angle) {
  const rad = toRadians(angle);
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

// Angle of a point around (cx, cy), in the convention above, in [-180, 180).
export function cartesianToAngle(cx, cy, x, y) {
  const deg = (Math.atan2(y - cy, x - cx) * 180) / Math.PI + 90;
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

const r3 = (n) => Math.round(n * 1000) / 1000;
const pt = ({ x, y }) => `${r3(x)} ${r3(y)}`;

/**
 * Annular sector ("ring slice") from `start` to `end` between `innerRadius`
 * and `outerRadius`, with rounded corners. `gap` is a constant *linear* gap
 * (in viewBox units) taken off both sides, so neighbouring slices keep
 * parallel gutters instead of wedge-shaped ones. `corner` is the corner
 * radius, clamped so it always fits.
 *
 * Pass `width` instead of `gap` for a bar of constant width centred in the
 * slice (a tick mark) rather than a wedge that widens outwards.
 */
export function ringSectorPath({ cx, cy, innerRadius, outerRadius, start, end, gap = 0, corner = 0, width }) {
  const deg = (len, r) => ((len / r) * 180) / Math.PI;
  const mid = (start + end) / 2;
  const oS = width ? mid - deg(width / 2, outerRadius) : start + deg(gap / 2, outerRadius);
  const oE = width ? mid + deg(width / 2, outerRadius) : end - deg(gap / 2, outerRadius);
  const iS = width ? mid - deg(width / 2, innerRadius) : start + deg(gap / 2, innerRadius);
  const iE = width ? mid + deg(width / 2, innerRadius) : end - deg(gap / 2, innerRadius);
  if (iE <= iS || oE <= oS) return "";

  const innerLen = ((iE - iS) * Math.PI * innerRadius) / 180;
  const c = clamp(corner, 0, Math.min((outerRadius - innerRadius) / 2, innerLen / 2));
  const P = (r, a) => polarToCartesian(cx, cy, r, a);
  const large = (span) => (span > 180 ? 1 : 0);

  if (c < 0.01) {
    return [
      `M ${pt(P(outerRadius, oS))}`,
      `A ${r3(outerRadius)} ${r3(outerRadius)} 0 ${large(oE - oS)} 1 ${pt(P(outerRadius, oE))}`,
      `L ${pt(P(innerRadius, iE))}`,
      `A ${r3(innerRadius)} ${r3(innerRadius)} 0 ${large(iE - iS)} 0 ${pt(P(innerRadius, iS))}`,
      "Z",
    ].join(" ");
  }

  // Sharp corners, then points `c` away from each corner along both edges.
  const OS = P(outerRadius, oS);
  const OE = P(outerRadius, oE);
  const IE = P(innerRadius, iE);
  const IS = P(innerRadius, iS);
  const toward = (from, to) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: from.x + (dx / len) * c, y: from.y + (dy / len) * c };
  };
  const oA = oS + deg(c, outerRadius);
  const oB = oE - deg(c, outerRadius);
  const iB = iE - deg(c, innerRadius);
  const iA = iS + deg(c, innerRadius);

  return [
    `M ${pt(toward(OS, IS))}`,
    `Q ${pt(OS)} ${pt(P(outerRadius, oA))}`,
    `A ${r3(outerRadius)} ${r3(outerRadius)} 0 ${large(oB - oA)} 1 ${pt(P(outerRadius, oB))}`,
    `Q ${pt(OE)} ${pt(toward(OE, IE))}`,
    `L ${pt(toward(IE, OE))}`,
    `Q ${pt(IE)} ${pt(P(innerRadius, iB))}`,
    iB > iA ? `A ${r3(innerRadius)} ${r3(innerRadius)} 0 ${large(iB - iA)} 0 ${pt(P(innerRadius, iA))}` : "",
    `Q ${pt(IS)} ${pt(toward(IS, OS))}`,
    "Z",
  ].join(" ");
}

/**
 * Tight bounding box of a ring between `start` and `end`: the arc's end
 * points plus every compass point (0°, 90°, 180°, 270°) the arc passes.
 */
export function ringBounds({ cx, cy, innerRadius, outerRadius, start, end }) {
  const angles = [start, end];
  for (let a = Math.ceil(start / 90) * 90; a <= end; a += 90) angles.push(a);
  const points = angles.flatMap((a) => [
    polarToCartesian(cx, cy, outerRadius, a),
    polarToCartesian(cx, cy, innerRadius, a),
  ]);
  points.push({ x: cx, y: cy });
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

/** Pie slice from the centre out to `radius`, between `start` and `end`. */
export function pieSlicePath({ cx, cy, radius, start, end }) {
  const a = polarToCartesian(cx, cy, radius, start);
  const b = polarToCartesian(cx, cy, radius, end);
  return `M ${r3(cx)} ${r3(cy)} L ${pt(a)} A ${r3(radius)} ${r3(radius)} 0 ${end - start > 180 ? 1 : 0} 1 ${pt(b)} Z`;
}
