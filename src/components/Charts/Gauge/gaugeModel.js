// Pure maths behind GaugeChart: no React here, so it is easy to test and reuse.
import { colorAt } from "../core/color";
import { clamp, ringBounds } from "../core/geometry";

// The gauge is drawn in viewBox units around (0, 0) with an outer radius of 100.
export const OUTER_RADIUS = 100;

export const valueToRatio = (value, min, max) => (max === min ? 0 : clamp((value - min) / (max - min), 0, 1));
export const ratioToValue = (ratio, min, max) => min + ratio * (max - min);
export const ratioToAngle = (ratio, startAngle, endAngle) => startAngle + ratio * (endAngle - startAngle);

/**
 * Ratio (0..1) of a pointer angle along the arc. Angles inside the arc map
 * linearly; angles in the open part of the ring (e.g. the bottom of a 270°
 * gauge) snap to whichever end is closer.
 */
export function angleToRatio(angle, startAngle, endAngle) {
  const sweep = endAngle - startAngle;
  let a = angle;
  while (a < startAngle) a += 360;
  while (a >= startAngle + 360) a -= 360;
  if (a <= endAngle) return (a - startAngle) / sweep;
  const pastEnd = a - endAngle;
  const beforeStart = startAngle + 360 - a;
  return pastEnd < beforeStart ? 1 : 0;
}

export const bandAt = (bands, value) =>
  bands?.find((band, i) => value >= band.from && (value < band.to || (i === bands.length - 1 && value <= band.to)));

/** Colour of a value: its band's colour, else its place on the gradient. */
export function colorForValue({ value, min, max, bands, stops }) {
  const band = bandAt(bands, value);
  return band?.color ?? colorAt(stops, valueToRatio(value, min, max));
}

/**
 * Viewbox that fits the ring tightly, plus `pad` units around it (room for
 * the hover lift, target marker and focus ring) and `bottomExtra` below.
 */
export function gaugeViewBox({ startAngle, endAngle, innerRadius, pad = 8, bottomExtra = 0 }) {
  const b = ringBounds({ cx: 0, cy: 0, innerRadius, outerRadius: OUTER_RADIUS, start: startAngle, end: endAngle });
  const x = b.minX - pad;
  const y = b.minY - pad;
  return { x, y, width: b.maxX - b.minX + pad * 2, height: b.maxY - b.minY + pad * 2 + bottomExtra };
}

/** One entry per segment: its angles, the value range it stands for and its colour. */
export function buildSegments({ count, startAngle, endAngle, min, max, bands, stops }) {
  const n = Math.max(1, Math.round(count));
  const pitch = (endAngle - startAngle) / n;
  return Array.from({ length: n }, (_, index) => {
    const startRatio = index / n;
    const endRatio = (index + 1) / n;
    const midRatio = (startRatio + endRatio) / 2;
    const from = ratioToValue(startRatio, min, max);
    const to = ratioToValue(endRatio, min, max);
    const mid = ratioToValue(midRatio, min, max);
    const band = bandAt(bands, mid);
    return {
      index,
      start: startAngle + index * pitch,
      end: startAngle + (index + 1) * pitch,
      mid: startAngle + (index + 0.5) * pitch,
      startRatio,
      endRatio,
      midRatio,
      from,
      to,
      band,
      color: band?.color ?? colorAt(stops, midRatio),
    };
  });
}
