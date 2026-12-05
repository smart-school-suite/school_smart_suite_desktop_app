import { useMemo } from "react";
import { useDarkMode } from "../../../hooks/common/useDarkMode";
import { valueFormatter } from "../core/format";
import BarChart from "./BarChart";

/**
 * Wide neutral bars with one in colour: the spotlighted bar carries its
 * value inside its top, its axis label sits in a pill, and a dotted average
 * line with a pill label runs behind. Hover moves the spotlight, a click
 * pins it (`selectedIndex` / `onSelectedIndexChange`), otherwise it rests on
 * the latest bar. Suits "this month against the others".
 *
 *   <HighlightBarChart data={months} xKey="month" valueKey="balance" label="Balance" currency="XAF" />
 *
 * Every other prop goes to BarChart.
 */
export default function HighlightBarChart({
  data,
  xKey = "x",
  valueKey = "value",
  label = "Value",
  color = "#5a4ee6",
  mutedColor,
  average = true,
  averageLabel,
  currency,
  locale,
  formatValue,
  restingIndex = "last",
  referenceLines = [],
  ...barProps
}) {
  const dark = useDarkMode();
  const format = useMemo(() => valueFormatter({ formatValue, currency, locale }), [formatValue, currency, locale]);
  const muted = mutedColor ?? (dark ? "#2e2e2e" : "#ececee");
  const series = useMemo(() => [{ key: valueKey, label, color, mutedColor: muted }], [valueKey, label, color, muted]);
  const refs = useMemo(
    () => (average ? [{ y: "average", label: averageLabel, variant: "pill" }, ...referenceLines] : referenceLines),
    [average, averageLabel, referenceLines]
  );

  return (
    <BarChart
      height={210}
      barRadius={8}
      barPadding={0.14}
      maxBarWidth={72}
      grid={false}
      showYAxis={false}
      emphasis="mute"
      valueLabels="active"
      activeLabel="pill"
      tooltip={false}
      selectable
      ariaLabel={label}
      {...barProps}
      data={data}
      xKey={xKey}
      series={series}
      formatValue={format}
      restingIndex={restingIndex}
      referenceLines={refs}
    />
  );
}
