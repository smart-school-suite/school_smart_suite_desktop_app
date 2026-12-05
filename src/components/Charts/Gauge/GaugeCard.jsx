import ChartCard from "../core/ChartCard";
import TrendBadge from "../core/TrendBadge";
import GaugeChart from "./GaugeChart";

/**
 * A gauge in a card: title, "⋯" menu, the gauge and a one-line summary
 * with a trend badge.
 *
 *   <GaugeCard
 *     title="New Students"
 *     value={145} max={200} label="Enrolled this term"
 *     message="Enrolment is up on last term" trend={25}
 *     menu={[{ label: "Refresh", icon: RefreshCw, onSelect: refetch }]}
 *   />
 *
 * Every other prop goes to GaugeChart (colors, segments, target, onChange…).
 * `loading` draws the gauge's own skeleton so the card keeps its shape.
 */
export default function GaugeCard({
  title,
  subtitle,
  menu,
  actions,
  message,
  trend,
  trendGoodWhen = "up",
  trendSuffix = "%",
  trendLabel,
  footer,
  error,
  onRetry,
  empty,
  gaugeMaxWidth = "17rem",
  className = "",
  style,
  ...gaugeProps
}) {
  const { loading } = gaugeProps;
  const hasSummary = message || (trend !== undefined && trend !== null);

  const summary =
    footer ??
    (hasSummary &&
      (loading ? (
        <span className="sss-gauge__skeleton" style={{ width: "70%", height: "0.7rem" }} />
      ) : (
        <div className="sss-gauge-card__summary">
          {message && <span className="sss-chart-card__muted">{message}</span>}
          <TrendBadge value={trend} goodWhen={trendGoodWhen} suffix={trendSuffix} label={trendLabel} />
        </div>
      )));

  return (
    <ChartCard
      title={title}
      subtitle={subtitle}
      menu={menu}
      actions={actions}
      error={error}
      onRetry={onRetry}
      empty={empty}
      footer={summary || undefined}
      className={`sss-gauge-card ${className}`}
      style={style}
    >
      <GaugeChart maxWidth={gaugeMaxWidth} className="mx-auto" {...gaugeProps} />
    </ChartCard>
  );
}
