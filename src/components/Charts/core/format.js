const cache = new Map();
const formatterFor = (decimals, compact) => {
  const key = `${decimals}|${compact}`;
  if (!cache.has(key)) {
    cache.set(
      key,
      new Intl.NumberFormat(undefined, compact
        ? { notation: "compact", maximumFractionDigits: 1 }
        : { minimumFractionDigits: 0, maximumFractionDigits: decimals })
    );
  }
  return cache.get(key);
};

// Default number shown in charts: grouped digits ("12,480") with up to
// `decimals` decimals, switching to compact ("125K", "3.4M") once a value
// would be too wide for a chart's centre.
export function formatChartNumber(value, decimals = 0) {
  if (!Number.isFinite(value)) return "—";
  return formatterFor(decimals, Math.abs(value) >= 100000).format(value);
}

// Number of decimals in a step: 0.25 → 2, 5 → 0.
export const stepDecimals = (step) => {
  const s = String(step);
  return s.includes(".") ? s.split(".")[1].length : 0;
};

// Snaps a value to the nearest multiple of `step` above `min`, without float noise.
export function snapToStep(value, step, min = 0) {
  if (!step || step <= 0) return value;
  const decimals = stepDecimals(step);
  return Number((Math.round((value - min) / step) * step + min).toFixed(decimals));
}
