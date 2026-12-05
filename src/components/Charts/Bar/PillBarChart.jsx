import { useMemo } from "react";
import { formatCompact, valueFormatter } from "../core/format";
import BarChart from "./BarChart";

/**
 * Many slim bars with fully rounded caps, e.g. sales or attendance per day
 * over a month. Hover dims the other bars and shows the day and value. Axis
 * labels thin out to fit, or every `xTickInterval` rows (7 for weekly
 * marks on daily data).
 *
 *   <PillBarChart data={days} xKey="date" valueKey="sales" label="Sales" currency="XAF" xTickInterval={7} />
 *
 * Every other prop goes to BarChart.
 */
export default function PillBarChart({
  data,
  xKey = "x",
  valueKey = "value",
  label = "Value",
  color = "#5a4ee6",
  currency,
  locale,
  formatValue,
  ...barProps
}) {
  const format = useMemo(() => valueFormatter({ formatValue, currency, locale }), [formatValue, currency, locale]);
  const series = useMemo(() => [{ key: valueKey, label, color }], [valueKey, label, color]);

  return (
    <BarChart
      height={200}
      barRadius="full"
      barPadding={0.45}
      maxBarWidth={10}
      minBarWidth={3}
      yTicks={3}
      formatY={formatCompact}
      emphasis="dim"
      ariaLabel={label}
      {...barProps}
      data={data}
      xKey={xKey}
      series={series}
      formatValue={format}
    />
  );
}
