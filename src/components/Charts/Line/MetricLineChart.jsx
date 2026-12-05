import { useMemo } from "react";
import LineChart from "./LineChart";

const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });

/**
 * One metric over time with a spotlight: a smooth line and area, a ring on
 * the point being read, a stem down to the axis and a white card above it
 * with the value, its name and a bar showing how close it is to the top of
 * the scale. One point stays spotlighted when nobody hovers (`restingIndex`,
 * the latest by default).
 *
 *   <MetricLineChart data={monthly} xKey="month" valueKey="revenue" label="Revenue" currency="XAF" />
 *   <MetricLineChart data={weeks} xKey="week" valueKey="avg" label="Average mark" formatValue={(v) => `${v}%`} restingIndex="max" />
 *
 * Every other prop goes to LineChart (height, curve, yDomain, referenceLines,
 * activeIndex / onActiveIndexChange, onPointClick, loading…).
 */
export default function MetricLineChart({
  data,
  xKey = "x",
  valueKey = "value",
  label = "Value",
  color = "#3d8bf2",
  currency,
  locale,
  formatValue,
  restingIndex = "last",
  ...lineProps
}) {
  const format = useMemo(() => {
    if (formatValue) return formatValue;
    if (currency) {
      const f = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol" });
      return (v) => f.format(v);
    }
    const f = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    return (v) => f.format(v);
  }, [formatValue, currency, locale]);

  const series = useMemo(() => [{ key: valueKey, label, color }], [valueKey, label, color]);

  return (
    <LineChart
      height={220}
      yTicks={6}
      dots={false}
      legend={false}
      crosshair="solid"
      tooltipVariant="card"
      activeDot="ring"
      formatY={(v) => compact.format(v)}
      ariaLabel={label}
      {...lineProps}
      data={data}
      xKey={xKey}
      series={series}
      formatValue={format}
      restingIndex={restingIndex}
    />
  );
}
