import { useMemo } from "react";
import GaugeChart from "./GaugeChart";

const currencyFormatters = new Map();
function currencyFormatter(currency, locale, whole = false) {
  const key = `${currency}|${locale ?? ""}|${whole}`;
  if (!currencyFormatters.has(key)) {
    currencyFormatters.set(
      key,
      new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", ...(whole && { minimumFractionDigits: 0 }) })
    );
  }
  return currencyFormatters.get(key);
}

/**
 * Progress towards a goal on a thin open arc with a knob at the current
 * amount, e.g. savings, fees collected against a budget, credits earned.
 *
 *   <GoalGauge value={1052.98} goal={1200} currency="USD" />
 *   <GoalGauge value={collected} goal={budget} currency="XAF" label="collected this term" />
 *
 * The centre shows the amount and "of <goal>" (or "Goal of … reached" once
 * met; amounts above the goal still show in full while the arc stays full).
 * Pass `onChange` to let the user set the amount by dragging the knob.
 * Every other prop is passed to GaugeChart, so the look can still be tuned
 * (colors, thickness, startAngle/endAngle, target, tooltip…).
 */
export default function GoalGauge({
  value,
  goal,
  min = 0,
  currency,
  locale,
  formatValue,
  label,
  reachedLabel,
  step,
  ...gaugeProps
}) {
  const formatter = useMemo(() => (currency ? currencyFormatter(currency, locale) : null), [currency, locale]);
  const format = formatValue ?? (formatter ? (v) => formatter.format(v) : undefined);
  // Snap to the currency's smallest unit (cents for USD, whole francs for XAF).
  const decimals = formatter?.resolvedOptions().maximumFractionDigits ?? 0;
  const resolvedStep = step ?? (decimals > 0 ? 1 / 10 ** decimals : 1);

  // A round goal reads better without cents: "of $1,200", not "of $1,200.00".
  const goalText = formatValue
    ? formatValue(goal)
    : currency
      ? currencyFormatter(currency, locale, Number.isInteger(goal)).format(goal)
      : new Intl.NumberFormat(locale).format(goal);
  const reached = Number(value) >= goal;
  const caption = reached ? reachedLabel ?? "Goal reached" : label ?? `of ${goalText}`;

  return (
    <GaugeChart
      variant="continuous"
      startAngle={-120}
      endAngle={120}
      thickness={0.075}
      colors="emerald"
      trackColor="neutral"
      showIndicator
      valueScale={0.66}
      labelScale={0.9}
      ariaLabel={`Progress towards ${goalText}`}
      {...gaugeProps}
      value={value}
      min={min}
      max={goal}
      step={resolvedStep}
      formatValue={format}
      label={caption}
      getAriaValueText={(v) => `${format ? format(v) : v} of ${goalText}${reached ? ", goal reached" : ""}`}
      className={`sss-gauge--goal ${reached ? "sss-gauge--goal-reached" : ""} ${gaugeProps.className ?? ""}`}
    />
  );
}
