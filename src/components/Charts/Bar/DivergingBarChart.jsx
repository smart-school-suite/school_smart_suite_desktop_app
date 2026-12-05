import { useMemo } from "react";
import { formatCompact, valueFormatter } from "../core/format";
import BarChart from "./BarChart";

/**
 * Gains and losses around zero, e.g. profit per week: positive bars rise in
 * one colour, negative bars drop in another. Rows can be clustered under one
 * label (`groupBy`: weeks under their month); the spotlighted cluster keeps
 * full colour while the rest fade to tints, and its axis label gets a pill.
 * Hover moves the spotlight, a click pins it, otherwise it rests on the
 * latest cluster.
 *
 *   <DivergingBarChart data={weeks} xKey="week" valueKey="profit" groupBy="month" label="Profit" currency="XAF" />
 *
 * Every other prop goes to BarChart (height, selectedIndex / onSelectedIndexChange, referenceLines…).
 */
export default function DivergingBarChart({
  data,
  xKey = "x",
  valueKey = "value",
  label = "Value",
  positiveColor = "#14bfdc",
  negativeColor = "#f2124d",
  groupBy,
  currency,
  locale,
  formatValue,
  restingIndex = "last",
  ...barProps
}) {
  const format = useMemo(() => valueFormatter({ formatValue, currency, locale }), [formatValue, currency, locale]);
  const series = useMemo(() => [{ key: valueKey, label, color: positiveColor, negativeColor }], [valueKey, label, positiveColor, negativeColor]);

  return (
    <BarChart
      height={220}
      barRadius="full"
      barPadding={0.3}
      maxBarWidth={16}
      groupGap={1}
      grid={false}
      yTicks={4}
      formatY={formatCompact}
      emphasis="mute"
      highlight={groupBy ? "group" : "bar"}
      activeLabel="pill"
      selectable
      ariaLabel={label}
      {...barProps}
      data={data}
      xKey={xKey}
      series={series}
      groupBy={groupBy}
      formatValue={format}
      restingIndex={restingIndex}
    />
  );
}
