import { useMemo } from "react";
import { formatCompact, valueFormatter } from "../core/format";
import BarChart from "./BarChart";

/**
 * One metric per period as solid rounded-top bars over a light grid, e.g.
 * page views or payments per day. The hovered bar brightens and a white
 * card shows its value, label and date with a bar showing how close it is
 * to the top of the scale. Matches MetricLineChart for dashboards that mix
 * the two.
 *
 *   <MetricBarChart data={days} xKey="date" valueKey="views" label="Page views" />
 *
 * Every other prop goes to BarChart.
 */
export default function MetricBarChart({
  data,
  xKey = "x",
  valueKey = "value",
  label = "Value",
  color = "#f7a21b",
  currency,
  locale,
  formatValue,
  ...barProps
}) {
  const format = useMemo(() => valueFormatter({ formatValue, currency, locale }), [formatValue, currency, locale]);
  const series = useMemo(() => [{ key: valueKey, label, color }], [valueKey, label, color]);

  return (
    <BarChart
      height={220}
      barRadius={4}
      barPadding={0.28}
      maxBarWidth={24}
      yTicks={6}
      formatY={formatCompact}
      emphasis="lighten"
      tooltipVariant="card"
      ariaLabel={label}
      {...barProps}
      data={data}
      xKey={xKey}
      series={series}
      formatValue={format}
    />
  );
}
