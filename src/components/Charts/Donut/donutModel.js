// Pure maths for DonutChart: slices, their angles and thickness, and where
// the labels around the ring go. Angles follow core/geometry: 0° is the top
// and angles grow clockwise.
import { polarToCartesian } from "../core/geometry";

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
};

/**
 * Rows → slices with share, angles and colour. Rows with no positive value
 * are left out (they would be invisible slivers). `sort` orders slices from
 * the largest down.
 *
 * Returns { slices, total }; each slice is
 * { key, label, value, share (0–1), start, end, mid, color, rank, row }.
 */
export function buildSlices(data, { nameKey, valueKey, keyKey, colors, startAngle = 0, sort = false }) {
  const rows = Array.isArray(data) ? data : [];
  let items = rows
    .map((row, index) => {
      if (!row || typeof row !== "object") return null;
      const label = row[nameKey] == null || row[nameKey] === "" ? `Item ${index + 1}` : String(row[nameKey]);
      return { key: String(row[keyKey] ?? label), label, value: toNumber(row[valueKey]), row, index };
    })
    .filter((item) => item && item.value > 0);

  // Duplicate keys would confuse React and hover state: make them unique.
  const seen = new Map();
  items = items.map((item) => {
    const count = seen.get(item.key) ?? 0;
    seen.set(item.key, count + 1);
    return count ? { ...item, key: `${item.key}-${count}` } : item;
  });

  if (sort) items = [...items].sort((a, b) => b.value - a.value);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const ranked = [...items].sort((a, b) => b.value - a.value);
  const max = ranked[0]?.value ?? 0;

  let angle = startAngle;
  const slices = items.map((item, index) => {
    const share = total ? item.value / total : 0;
    const start = angle;
    const end = angle + share * 360;
    angle = end;
    return {
      ...item,
      share,
      start,
      end,
      mid: (start + end) / 2,
      color: colors[index % colors.length],
      rank: ranked.indexOf(item),
      weight: max ? item.value / max : 0,
    };
  });
  return { slices, total };
}

/**
 * Outer radius of a slice. With `vary`, bigger slices stand out further:
 * the largest gets the full ring, the smallest `minThickness` of it.
 */
export function sliceOuterRadius(slice, { innerRadius, outerRadius, vary, minThickness }) {
  if (!vary) return outerRadius;
  const band = outerRadius - innerRadius;
  return innerRadius + band * (minThickness + (1 - minThickness) * slice.weight);
}

/**
 * Places a label beside each slice, in a column left or right of the ring
 * (whichever side the slice's middle is on), then pushes labels apart so
 * none overlap and all stay inside the box.
 *
 * Returns [{ key, side: "left" | "right", x, y }] with x at the label's
 * inner edge (nearest the ring) and y at its vertical centre.
 */
export function layoutLabels(slices, { cx, cy, radius, gap, height, labelHeight }) {
  const placed = slices.map((slice) => {
    const anchor = polarToCartesian(cx, cy, radius + gap, slice.mid);
    const side = anchor.x >= cx - 0.5 ? "right" : "left";
    return { key: slice.key, side, x: side === "right" ? cx + radius + gap : cx - radius - gap, y: anchor.y, mid: slice.mid };
  });
  const half = labelHeight / 2;
  for (const side of ["left", "right"]) {
    const column = placed.filter((label) => label.side === side).sort((a, b) => a.y - b.y);
    // Push down any label that overlaps the one above it…
    for (let i = 0; i < column.length; i += 1) {
      const min = i === 0 ? half : column[i - 1].y + labelHeight;
      if (column[i].y < min) column[i].y = min;
    }
    // …then back up from the bottom edge if the column ran out of room.
    for (let i = column.length - 1; i >= 0; i -= 1) {
      const max = i === column.length - 1 ? height - half : column[i + 1].y - labelHeight;
      if (column[i].y > max) column[i].y = max;
    }
  }
  return placed;
}

/** Share as a label: "40%", "2.5%" for small slices, "<0.1%" for slivers. */
export function formatShare(share) {
  const percent = share * 100;
  if (percent > 0 && percent < 0.1) return "<0.1%";
  const tenth = Math.round(percent * 10) / 10;
  return `${tenth < 10 && tenth % 1 !== 0 ? tenth.toFixed(1) : Math.round(percent)}%`;
}
