import { useMemo } from "react";
import { formatCompact, valueFormatter } from "../core/format";
import LineChart from "./LineChart";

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
  const format = useMemo(() => valueFormatter({ formatValue, currency, locale }), [formatValue, currency, locale]);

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
      formatY={formatCompact}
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
