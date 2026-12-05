import { useMemo } from "react";
import { valueFormatter } from "../core/format";
import BarChart from "./BarChart";

/**
 * A stepped histogram: touching columns under one tinted area with a crisp
 * stepped top edge, faint dividers between columns and a dotted average
 * line with a pill label ("Avg 6.8%"). Hover lights up a column and shows
 * its value. Suits a balance or rate per period where the overall shape
 * matters more than single bars.
 *
 *   <StepBarChart data={days} xKey="day" valueKey="balance" label="Balance" formatValue={(v) => `${v}%`} />
 *
 * `average` (default true) draws the average line; `averageLabel` renames it
 * (a string or `(avg) => string`). Every other prop goes to BarChart.
 */
export default function StepBarChart({
  data,
  xKey = "x",
  valueKey = "value",
  label = "Value",
  color = "#7a6cf0",
  average = true,
  averageLabel,
  currency,
  locale,
  formatValue,
  referenceLines = [],
  ...barProps
}) {
  const format = useMemo(() => valueFormatter({ formatValue, currency, locale }), [formatValue, currency, locale]);
  const series = useMemo(() => [{ key: valueKey, label, color }], [valueKey, label, color]);
  const refs = useMemo(
    () => (average ? [{ y: "average", label: averageLabel, variant: "pill" }, ...referenceLines] : referenceLines),
    [average, averageLabel, referenceLines]
  );

  return (
    <BarChart
      shape="step"
      height={200}
      grid={false}
      showYAxis={false}
      yTicks={4}
      emphasis="none"
      ariaLabel={label}
      {...barProps}
      data={data}
      xKey={xKey}
      series={series}
      formatValue={format}
      referenceLines={refs}
    />
  );
}
