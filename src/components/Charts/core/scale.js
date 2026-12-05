// Scale maths shared by the cartesian charts (line, bar…): nice ticks, linear
// scales and label thinning. No React here.

/** Round step (1, 2, 2.5 or 5 × 10ⁿ) giving about `count` ticks between min and max. */
export function niceStep(min, max, count = 5) {
  const raw = Math.abs(max - min) / Math.max(1, count);
  if (!raw) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const unit = raw / pow;
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10) * pow;
}

/** Domain widened to round numbers, and the ticks inside it. */
export function niceTicks(min, max, count = 5) {
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const step = niceStep(min, max, count);
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Number(v.toFixed(10)));
  return { min: lo, max: hi, ticks };
}

export const linearScale = (d0, d1, r0, r1) => {
  const span = d1 - d0 || 1;
  const f = (v) => r0 + ((v - d0) / span) * (r1 - r0);
  f.invert = (px) => d0 + ((px - r0) / (r1 - r0)) * span;
  return f;
};

/** Index of the x value closest to a pixel position. */
export function nearestIndex(xs, px) {
  let best = 0;
  let bestDist = Infinity;
  xs.forEach((x, i) => {
    const d = Math.abs(x - px);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
}

/** Every n-th x label so labels never overlap: n from the available width. */
export function labelStep(count, plotWidth, longestLabelChars, charWidth = 6.4, gap = 14) {
  const fit = Math.max(1, Math.floor(plotWidth / (longestLabelChars * charWidth + gap)));
  return Math.max(1, Math.ceil(count / fit));
}
