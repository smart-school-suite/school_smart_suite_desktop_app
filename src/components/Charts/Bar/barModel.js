// Pure maths behind BarChart: bands, stacks and bar shapes. No React here.

const r2 = (n) => Math.round(n * 100) / 100;

/**
 * Runs of consecutive rows that share a group key (weeks of a month…):
 * [{ key, start, end }] with `end` inclusive. No keys → one run per row.
 */
export function groupRuns(keys) {
  const runs = [];
  keys.forEach((key, i) => {
    const last = runs[runs.length - 1];
    if (last && last.key === key) last.end = i;
    else runs.push({ key, start: i, end: i });
  });
  return runs;
}

/**
 * Horizontal layout of `count` bands across [start, start + width].
 *
 * padding     share of each band left empty around the bar (0 = bars touch)
 * maxBar      widest a bar may get, px (the band keeps its width, the bar centres)
 * minBar      thinnest a bar may get, px
 * groups      optional group key per row; `groupGap` extra empty band(s) between groups
 *
 * Returns one { band, bandStart, x, width, center } per row: `band*` is the
 * hover / hit area, `x`/`width` the drawn bar.
 */
export function bandLayout({ count, start, width, padding = 0.3, maxBar = Infinity, minBar = 1, groups, groupGap = 0.8 }) {
  if (!count || width <= 0) return [];
  const runs = groups ? groupRuns(groups) : null;
  const gaps = runs ? Math.max(0, runs.length - 1) * groupGap : 0;
  const band = width / (count + gaps);
  const bar = Math.max(minBar, Math.min(maxBar, band * (1 - padding)));
  const out = [];
  let cursor = start;
  let run = 0;
  for (let i = 0; i < count; i++) {
    if (runs && i > 0 && runs[run].end < i) {
      run++;
      cursor += band * groupGap;
    }
    const center = cursor + band / 2;
    out.push({ band, bandStart: cursor, x: center - bar / 2, width: bar, center });
    cursor += band;
  }
  return out;
}

/** Splits a band into side-by-side slots for grouped (not stacked) series. */
export function subBands(bar, slots, innerGap = 0.12) {
  if (slots <= 1) return [{ x: bar.x, width: bar.width }];
  const gap = (bar.width * innerGap) / (slots - 1 || 1);
  const w = (bar.width - gap * (slots - 1)) / slots;
  return Array.from({ length: slots }, (_, i) => ({ x: bar.x + i * (w + gap), width: w }));
}

const num = (v) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));

/**
 * Value spans per row and series: { value, from, to } in data units.
 * Stacked: positives pile up from 0, negatives pile down from 0, separately.
 * Not stacked: every bar spans 0 → value.
 */
export function spans(data, keys, stacked) {
  return data.map((row) => {
    let up = 0;
    let down = 0;
    const out = {};
    for (const key of keys) {
      const value = num(row[key]);
      if (value === null) {
        out[key] = { value: null, from: 0, to: 0 };
      } else if (!stacked) {
        out[key] = { value, from: 0, to: value };
      } else if (value >= 0) {
        out[key] = { value, from: up, to: up + value };
        up += value;
      } else {
        out[key] = { value, from: down, to: down + value };
        down += value;
      }
    }
    return out;
  });
}

/** Smallest and largest value any bar reaches (stack totals included). */
export function extent(rows, keys) {
  let lo = Infinity;
  let hi = -Infinity;
  for (const row of rows) {
    for (const key of keys) {
      const s = row[key];
      if (!s || s.value === null) continue;
      lo = Math.min(lo, s.from, s.to);
      hi = Math.max(hi, s.from, s.to);
    }
  }
  return lo === Infinity ? null : [lo, hi];
}

/**
 * A bar from pixel y `y0` (its base) to `y1` (its value end), rounded at the
 * value end only (or both ends with `both`). `radius` = "full" for a
 * pill-shaped cap. Works for bars going up (y1 < y0) or down (y1 > y0).
 */
export function barPath(x, width, y0, y1, radius = 0, both = false) {
  const h = Math.abs(y1 - y0);
  if (width <= 0 || h < 0.01) return "";
  const r = Math.max(0, Math.min(radius === "full" ? width / 2 : radius, width / 2, both ? h / 2 : h));
  const up = y1 <= y0;
  const top = up ? y1 : y0;
  const bottom = up ? y0 : y1;
  const rTop = up || both ? r : 0;
  const rBottom = !up || both ? r : 0;
  const L = r2(x);
  const R = r2(x + width);
  return [
    `M ${L} ${r2(bottom - rBottom)}`,
    `V ${r2(top + rTop)}`,
    rTop ? `Q ${L} ${r2(top)} ${r2(x + rTop)} ${r2(top)}` : "",
    `H ${r2(x + width - rTop)}`,
    rTop ? `Q ${R} ${r2(top)} ${R} ${r2(top + rTop)}` : "",
    `V ${r2(bottom - rBottom)}`,
    rBottom ? `Q ${R} ${r2(bottom)} ${r2(x + width - rBottom)} ${r2(bottom)}` : "",
    `H ${r2(x + rBottom)}`,
    rBottom ? `Q ${L} ${r2(bottom)} ${L} ${r2(bottom - rBottom)}` : "",
    "Z",
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Histogram outline across touching bands: `tops` are pixel ys (null = no
 * value, drops to the baseline). Returns { area, line }: the filled shape
 * and the stepped top edge on its own (for a crisp stroke).
 */
export function stepPaths(bands, tops, baseline) {
  if (!bands.length) return { area: "", line: "" };
  let area = "";
  let line = "";
  bands.forEach((b, i) => {
    const y = tops[i] ?? baseline;
    const left = r2(b.bandStart);
    const right = r2(b.bandStart + b.band);
    if (i === 0) {
      area = `M ${left} ${r2(baseline)} V ${r2(y)}`;
      line = `M ${left} ${r2(y)}`;
    } else {
      area += ` V ${r2(y)}`;
      line += ` V ${r2(y)}`;
    }
    area += ` H ${right}`;
    line += ` H ${right}`;
  });
  return { area: `${area} V ${r2(baseline)} Z`, line };
}

/** Row index for "last" | "max" | "min" | a number, read from `key`; null if none. */
export function resolveIndex(spec, data, key) {
  if (spec === null || spec === undefined || !data.length) return null;
  if (typeof spec === "number") return spec >= 0 && spec < data.length ? spec : null;
  const points = data.map((row, i) => ({ i, v: num(row[key]) })).filter((p) => p.v !== null);
  if (!points.length) return null;
  if (spec === "last") return points[points.length - 1].i;
  if (spec === "first") return points[0].i;
  const pick = spec === "min" ? (a, b) => (b.v < a.v ? b : a) : (a, b) => (b.v > a.v ? b : a);
  return points.reduce(pick).i;
}

/** Mean of a column, ignoring missing values. */
export function mean(data, key) {
  const values = data.map((row) => num(row[key])).filter((v) => v !== null);
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}
