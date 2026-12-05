import GaugeChart from "./GaugeChart";

/**
 * A score out of a maximum on a dial of fine tick marks, e.g. an average
 * mark, a performance index or a completion score.
 *
 *   <ScoreGauge value={75} />                       // "75 / 100", 0 and 100 at the ends
 *   <ScoreGauge value={14.5} max={20} step={0.5} label="Class average" />
 *
 * `showMax` prints "/ max" beside the score; `showRangeLabels` the min and
 * max at the ends of the dial. Pass `onChange` to set the score by dragging.
 * Every other prop is passed to GaugeChart (colors, bands, target, tooltip…).
 */
// Tooltip without the "/ max" suffix: "88 – 90" and "13 points to go".
function scoreTooltip({ kind, from, to, value, reached, band, color, format }) {
  const range = from === to ? format(from) : `${format(from)} – ${format(to)}`;
  const gapLeft = to - value;
  return (
    <>
      <span className="sss-gauge__tooltip-title">
        {color && <span className="sss-gauge__tooltip-dot" style={{ background: color }} />}
        {kind === "target" ? "Target" : band?.label ?? range}
      </span>
      {(kind === "target" || band) && <span>{range}</span>}
      <span className="sss-gauge__tooltip-muted">
        {reached ? "Reached" : `${format(gapLeft)} ${gapLeft === 1 ? "point" : "points"} to go`}
      </span>
    </>
  );
}

export default function ScoreGauge({ value, min = 0, max = 100, showMax = true, formatValue, ...gaugeProps }) {
  const maxText = formatValue ? formatValue(max) : new Intl.NumberFormat().format(max);
  return (
    <GaugeChart
      segments={50}
      segmentShape="bar"
      segmentGap={0.6}
      thickness={0.17}
      colors="cobalt"
      trackOpacity={0.16}
      face
      showRangeLabels
      valueScale={0.74}
      tooltip={scoreTooltip}
      ariaLabel="Score"
      getAriaValueText={(v) => `${formatValue ? formatValue(v) : v} out of ${maxText}`}
      {...gaugeProps}
      value={value}
      min={min}
      max={max}
      formatValue={formatValue}
      valueSuffix={showMax ? `/ ${maxText}` : gaugeProps.valueSuffix}
      className={`sss-gauge--score ${gaugeProps.className ?? ""}`}
    />
  );
}
