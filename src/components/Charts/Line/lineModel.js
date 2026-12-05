// Pure maths behind LineChart: curve paths and gaps. No React here.
// Scales and ticks live in core/scale.js (shared with the bar chart) and are re-exported here.
export { labelStep, linearScale, nearestIndex, niceStep, niceTicks } from "../core/scale";

/** "category" (evenly spaced labels), "time" (Dates) or "number", from the x values. */
export function detectXType(values) {
  if (values.length && values.every((v) => v instanceof Date)) return "time";
  if (values.length && values.every((v) => typeof v === "number" && Number.isFinite(v))) return "number";
  return "category";
}

/** Splits points at missing values (gaps), unless `connectNulls`. */
export function segmentsOf(points, connectNulls = false) {
  const segments = [];
  let current = [];
  for (const p of points) {
    if (p.y === null) {
      if (!connectNulls && current.length) {
        segments.push(current);
        current = [];
      }
      continue;
    }
    current.push(p);
  }
  if (current.length) segments.push(current);
  return segments;
}

const r2 = (n) => Math.round(n * 100) / 100;
const sign = (n) => (n < 0 ? -1 : 1);

// Monotone cubic interpolation (Fritsch–Carlson, as in d3.curveMonotoneX):
// smooth like a spline but never overshoots the data, so a curve between 40
// and 60 never dips to 35 and every peak is a real data point.
function tangent3(p0, p1, p2) {
  const h0 = p1.x - p0.x;
  const h1 = p2.x - p1.x;
  const s0 = (p1.y - p0.y) / (h0 || (h1 < 0 && -0));
  const s1 = (p2.y - p1.y) / (h1 || (h0 < 0 && -0));
  const p = (s0 * h1 + s1 * h0) / (h0 + h1);
  return (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
}
function tangent2(p0, p1, t) {
  const h = p1.x - p0.x;
  return h ? ((3 * (p1.y - p0.y)) / h - t) / 2 : t;
}

/** SVG path through points: "monotone" (default), "linear" or "step". */
export function linePath(points, curve = "monotone") {
  if (!points.length) return "";
  const [first] = points;
  if (points.length === 1) return `M ${r2(first.x)} ${r2(first.y)}`;
  if (curve === "linear") return points.map((p, i) => `${i ? "L" : "M"} ${r2(p.x)} ${r2(p.y)}`).join(" ");
  if (curve === "step") {
    let d = `M ${r2(first.x)} ${r2(first.y)}`;
    for (let i = 1; i < points.length; i++) {
      const mid = (points[i - 1].x + points[i].x) / 2;
      d += ` H ${r2(mid)} V ${r2(points[i].y)}`;
    }
    return `${d} H ${r2(points[points.length - 1].x)}`;
  }
  if (points.length === 2) return `M ${r2(first.x)} ${r2(first.y)} L ${r2(points[1].x)} ${r2(points[1].y)}`;

  const t = points.map((p, i) => (i === 0 || i === points.length - 1 ? null : tangent3(points[i - 1], p, points[i + 1])));
  t[0] = tangent2(points[0], points[1], t[1]);
  t[points.length - 1] = tangent2(points[points.length - 1], points[points.length - 2], t[points.length - 2]);

  let d = `M ${r2(first.x)} ${r2(first.y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const dx = (b.x - a.x) / 3;
    d += ` C ${r2(a.x + dx)} ${r2(a.y + dx * t[i])} ${r2(b.x - dx)} ${r2(b.y - dx * t[i + 1])} ${r2(b.x)} ${r2(b.y)}`;
  }
  return d;
}

/** The line's path closed down to `baseline` (pixel y), for the area fill. */
export function areaPath(points, baseline, curve = "monotone") {
  if (points.length < 2) return "";
  const last = points[points.length - 1];
  return `${linePath(points, curve)} L ${r2(last.x)} ${r2(baseline)} L ${r2(points[0].x)} ${r2(baseline)} Z`;
}

