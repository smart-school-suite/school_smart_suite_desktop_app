import { useMemo } from "react";
import { useDarkMode } from "../../../hooks/common/useDarkMode";
import { compactFormatter, valueFormatter } from "../core/format";
import BarChart from "./BarChart";

const monthShort = new Intl.DateTimeFormat(undefined, { month: "short" });
const monthYear = new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" });

/**
 * Striped bars with one in colour, e.g. a balance per month. The others are
 * grey with light diagonal stripes; the spotlighted bar is striped in its
 * colour, a dashed line marks its level across the chart, a card above it
 * shows the date and value, and its axis label takes the colour. The card
 * stays up when nobody hovers: on the selected bar (click or Enter), else
 * on the latest one (`restingIndex`).
 *
 *   <HatchedBarChart data={months} xKey="month" valueKey="balance" label="Balance" currency="USD" />
 *
 * Date x values show as "Jan" on the axis and "Jun 2025" in the card.
 * Every other prop goes to BarChart.
 */
export default function HatchedBarChart({
  data = [],
  xKey = "x",
  valueKey = "value",
  label = "Value",
  color = "#ff5b1f",
  mutedColor,
  currency,
  locale,
  formatValue,
  restingIndex = "last",
  ...barProps
}) {
  const dark = useDarkMode();
  const format = useMemo(() => valueFormatter({ formatValue, currency, locale }), [formatValue, currency, locale]);
  const formatY = useMemo(() => compactFormatter({ currency, locale }), [currency, locale]);
  const muted = mutedColor ?? (dark ? "#2c2c2c" : "#e4e4e7");
  const series = useMemo(() => [{ key: valueKey, label, color, mutedColor: muted }], [valueKey, label, color, muted]);
  const dates = data.length > 0 && data[0][xKey] instanceof Date;

  return (
    <BarChart
      height={220}
      barRadius={6}
      barPadding={0.24}
      maxBarWidth={60}
      grid={false}
      yTicks={4}
      formatY={formatY}
      formatX={dates ? (v) => monthShort.format(v) : undefined}
      formatTooltipX={dates ? (v) => monthYear.format(v) : undefined}
      barPattern="hatch"
      emphasis="mute"
      activeLine
      activeLabel="color"
      tooltipVariant="stat"
      tooltipTrigger="spotlight"
      selectable
      ariaLabel={label}
      {...barProps}
      data={data}
      xKey={xKey}
      series={series}
      formatValue={format}
      restingIndex={restingIndex}
    />
  );
}
