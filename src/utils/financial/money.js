// Money formatting for the financial screens. `currency` is the school's
// currency: an ISO code ("XAF") uses the local symbol ("FCFA"); anything else
// is used as a prefix as given.

const isIso = (currency) => /^[A-Z]{3}$/.test(String(currency ?? ""));

/**
 *   const money = makeMoneyFormat("XAF");
 *   money.full(48250000)     → "FCFA 48,250,000"
 *   money.compact(48250000)  → "FCFA 48.3M"
 *   money.axis(48250000)     → "48M"        (chart axes, no symbol)
 *   money.symbol             → "FCFA"
 *   money.number(48250000)   → "48,250,000" (no symbol, for a figure with the symbol set apart)
 */
export function makeMoneyFormat(currency = "XAF", locale = "en-US") {
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const compactNumber = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const axisNumber = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 0 });
  let symbol = String(currency ?? "");
  let full = (v) => `${symbol} ${plain.format(v)}`;
  let compact = (v) => `${symbol} ${compactNumber.format(v)}`;

  if (isIso(currency)) {
    const fullFmt = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0, minimumFractionDigits: 0 });
    const compactFmt = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", notation: "compact", maximumFractionDigits: 1 });
    symbol = fullFmt.formatToParts(0).find((p) => p.type === "currency")?.value ?? currency;
    full = (v) => fullFmt.format(v).replace(/ /g, " ");
    compact = (v) => compactFmt.format(v).replace(/ /g, " ");
  }

  const safe = (fn) => (v) => (Number.isFinite(v) ? fn(v) : "—");
  return {
    symbol,
    full: safe(full),
    compact: safe(compact),
    axis: safe((v) => axisNumber.format(v)),
    number: safe((v) => plain.format(v)),
  };
}
