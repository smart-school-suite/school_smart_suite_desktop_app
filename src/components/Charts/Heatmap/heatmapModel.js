// Pure maths behind HeatmapChart: no React here.
import { colorAt } from "../core/color";

const keyOf = (item) => (item && typeof item === "object" ? item.key ?? item.label : item);
const labelOf = (item) => (item && typeof item === "object" ? item.label ?? item.key : item);

/** Rows / columns may be plain values ("Mon") or { key, label } objects. */
export const normalizeAxis = (items = []) =>
  items.map((item, index) => ({ key: keyOf(item), label: labelOf(item), index }));

/**
 * Builds the grid of cells. `data` is either a matrix aligned with
 * rows × columns (`data[rowIndex][columnIndex]`), or a list of
 * `{ row, column, value }` (row / column matching an axis key).
 * Missing values become `null` (drawn as empty cells).
 */
export function buildGrid({ rows, columns, data }) {
  const isMatrix = Array.isArray(data) && data.length > 0 && Array.isArray(data[0]);
  const lookup = new Map();
  if (!isMatrix) {
    for (const d of data ?? []) lookup.set(`${d.row}\u0000${d.column}`, d);
  }
  return rows.map((row) =>
    columns.map((column) => {
      const source = isMatrix ? data[row.index]?.[column.index] : lookup.get(`${row.key}\u0000${column.key}`);
      const raw = source && typeof source === "object" ? source.value : source;
      const value = raw === undefined || raw === null || Number.isNaN(Number(raw)) ? null : Number(raw);
      const datum = source && typeof source === "object" ? source : undefined;
      // { hidden: true } keeps the slot but draws nothing (e.g. calendar days outside the range).
      return { row, column, value, datum, hidden: Boolean(datum?.hidden) };
    })
  );
}

export function valueDomain(grid, { min, max } = {}) {
  const values = grid.flat().filter((c) => !c.hidden).map((c) => c.value).filter((v) => v !== null);
  const lo = min ?? (values.length ? Math.min(0, ...values) : 0);
  const hi = max ?? (values.length ? Math.max(...values) : 1);
  return { min: lo, max: hi === lo ? lo + 1 : hi, total: values.reduce((a, b) => a + b, 0), count: values.length };
}

/**
 * Colour scale. With `levels` (a number) values fall into that many equal
 * steps between min and max; with `thresholds` ([10, 20, 40]) into the
 * ranges those boundaries make; with `levels="continuous"` every value gets
 * its exact place on the ramp.
 */
export function createScale({ min, max, levels = 5, thresholds, stops }) {
  if (levels === "continuous" && !thresholds) {
    const t = (v) => (v - min) / (max - min);
    return {
      continuous: true,
      levelOf: () => null,
      colorOf: (v) => colorAt(stops, Math.min(1, Math.max(0, t(v)))),
      legend: [],
    };
  }
  const bounds = thresholds?.length
    ? [...thresholds].sort((a, b) => a - b)
    : Array.from({ length: Math.max(1, levels) - 1 }, (_, i) => min + ((i + 1) * (max - min)) / Math.max(1, levels));
  const count = bounds.length + 1;
  const levelOf = (v) => {
    let i = 0;
    while (i < bounds.length && v >= bounds[i]) i++;
    return i;
  };
  const colorOfLevel = (i) => colorAt(stops, count === 1 ? 1 : i / (count - 1));
  const legend = Array.from({ length: count }, (_, i) => ({
    level: i,
    color: colorOfLevel(i),
    from: i === 0 ? min : bounds[i - 1],
    to: i === count - 1 ? max : bounds[i],
    // With custom thresholds the top step has no upper bound ("5+").
    openEnded: Boolean(thresholds?.length) && i === count - 1,
  }));
  return { continuous: false, levelOf, colorOf: (v) => colorOfLevel(levelOf(v)), legend };
}

/**
 * Turns raw records into heatmap data by grouping them into cells.
 *
 *   // attendance records → absences per weekday × month
 *   buildHeatmapData(absences, {
 *     row: (a) => WEEKDAYS[new Date(a.date).getDay()],
 *     column: (a) => MONTHS[new Date(a.date).getMonth()],
 *   })
 *
 * `value` (optional) is what each record adds; it counts records by default.
 */
export function buildHeatmapData(records = [], { row, column, value = () => 1 }) {
  const cells = new Map();
  for (const record of records) {
    const r = row(record);
    const c = column(record);
    if (r === undefined || r === null || c === undefined || c === null) continue;
    const key = `${r}\u0000${c}`;
    const cell = cells.get(key) ?? { row: r, column: c, value: 0 };
    cell.value += Number(value(record)) || 0;
    cells.set(key, cell);
  }
  return [...cells.values()];
}

export const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
