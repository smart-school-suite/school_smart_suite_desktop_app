// Money formatting with the school's currency text in front ("FCFA 3,411,000",
// "FCFA 3.4M"). Works for any currency text, ISO code or not, so a school
// whose country stores "FCFA" instead of "XAF" never breaks a chart.
const grouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compactNumber = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export function makeMoneyFormat(currency) {
  const prefix = currency ? `${currency} ` : "";
  const safe = (format) => (value) => (Number.isFinite(Number(value)) ? `${prefix}${format(Number(value))}` : "—");
  return {
    full: safe((value) => grouped.format(Math.round(value))),
    compact: safe((value) => compactNumber.format(value)),
    // Compact without the currency, for a second figure beside a full one ("of 2.1M").
    short: (value) => (Number.isFinite(Number(value)) ? compactNumber.format(Number(value)) : "—"),
  };
}
