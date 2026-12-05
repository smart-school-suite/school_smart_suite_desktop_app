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

const compactNumber = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });

// Short axis numbers: 0, 10K, 2.5M.
export const formatCompact = (value) => (Number.isFinite(value) ? compactNumber.format(value) : "—");

// The value formatter a chart preset hands its engine: `formatValue` when
// given, money when `currency` is given ("FCFA 39,800", "$16,152.96"; whole
// amounts drop the ".00"), else a grouped number.
export function valueFormatter({ formatValue, currency, locale, decimals = 2 } = {}) {
  if (formatValue) return formatValue;
  const f = currency
    ? new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", minimumFractionDigits: 0 })
    : new Intl.NumberFormat(locale, { maximumFractionDigits: decimals });
  return (value) => (Number.isFinite(value) ? f.format(value) : "—");
}

// Compact axis numbers, as money when `currency` is given: "$20K", "FCFA 1.2M".
export function compactFormatter({ currency, locale } = {}) {
  if (!currency) return formatCompact;
  const f = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", notation: "compact", maximumFractionDigits: 1 });
  return (value) => (Number.isFinite(value) ? f.format(value) : "—");
}
