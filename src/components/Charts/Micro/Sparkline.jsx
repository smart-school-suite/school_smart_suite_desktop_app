import { useId, useMemo, useState } from "react";
import { useElementSize } from "../../../hooks/common/useElementSize";
import { formatChartNumber } from "../core/format";
import { linePath } from "../Line/lineModel";
import { nearestIndex } from "../core/scale";

/**
 * Tiny trend line for a metric card: no axes, a soft area, a dot on the
 * latest value, and a small tooltip with the month and value on hover.
 *
 *   <Sparkline data={[{ label: "Sep 2026", value: 134e6 }, …]} color="#0ea7e9"
 *     highlight={[9, 11]} formatValue={money.compact} ariaLabel="Tuition collected per month" />
 *
 * data        [{ label, value }] (or plain numbers)
 * highlight   [startIndex, endIndex]: a soft band behind those points (the selected period)
 * area        gradient under the line (default true)
 * includeZero start the scale at 0 instead of the lowest value
 */
export default function Sparkline({
  data = [],
  height = 44,
  color = "#0ea7e9",
  area = true,
  includeZero = false,
  highlight,
  strokeWidth = 1.75,
  formatValue = (v) => formatChartNumber(v, 1),
  ariaLabel = "Trend",
  className = "",
}) {
  const uid = useId().replace(/:/g, "");
  const [ref, { width }] = useElementSize();
  const [hover, setHover] = useState(null);
  const points = useMemo(() => data.map((d, i) => (typeof d === "number" ? { label: String(i + 1), value: d } : d)), [data]);

  const pad = { x: 3, top: 5, bottom: 4 };
  const values = points.map((p) => p.value).filter(Number.isFinite);
  const lo = includeZero ? Math.min(0, ...values) : Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const x = (i) => pad.x + (points.length < 2 ? (width - 2 * pad.x) / 2 : (i * (width - 2 * pad.x)) / (points.length - 1));
  const y = (v) => pad.top + (1 - (v - lo) / span) * (height - pad.top - pad.bottom);
  const xy = width > 0 ? points.map((p, i) => ({ x: x(i), y: y(p.value) })) : [];
  const line = xy.length ? linePath(xy, "monotone") : "";
  const step = points.length > 1 ? (width - 2 * pad.x) / (points.length - 1) : width;

  const last = points.length - 1;
  const active = hover ?? last;
  const first = points[0];
  const summary = points.length
    ? `${ariaLabel}: ${formatValue(first.value)} in ${first.label}, ${formatValue(points[last].value)} in ${points[last].label}`
    : `${ariaLabel}: no data`;

  return (
    <div
      ref={ref}
      className={`sss-micro ${className}`}
      style={{ height }}
      role="img"
      aria-label={summary}
      onPointerMove={(e) => {
        if (!xy.length) return;
        const rect = e.currentTarget.getBoundingClientRect();
        setHover(nearestIndex(xy.map((p) => p.x), e.clientX - rect.left));
      }}
      onPointerLeave={() => setHover(null)}
    >
      {width > 0 && xy.length > 0 && (
        <svg width={width} height={height} aria-hidden="true" className="sss-micro__svg">
          <defs>
            <linearGradient id={`spark-${uid}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.24} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          {highlight && (
            <rect
              className="sss-micro__band"
              x={Math.max(0, x(highlight[0]) - step / 2)}
              width={Math.min(width, x(highlight[1]) + step / 2) - Math.max(0, x(highlight[0]) - step / 2)}
              y={0}
              height={height}
              rx={4}
              fill={color}
            />
          )}
          {area && <path d={`${line} L ${xy[last].x} ${height} L ${xy[0].x} ${height} Z`} fill={`url(#spark-${uid})`} />}
          <path className="sss-micro__line" d={line} stroke={color} strokeWidth={strokeWidth} />
          {hover !== null && <line className="sss-micro__guide" x1={xy[active].x} x2={xy[active].x} y1={0} y2={height} />}
          <circle className="sss-micro__dot" cx={xy[active].x} cy={xy[active].y} r={hover !== null ? 3.5 : 2.75} fill={color} />
        </svg>
      )}
      {hover !== null && xy[hover] && (
        <div
          className={`sss-chart-tooltip sss-micro__tip ${hover < points.length * 0.2 ? "sss-chart-tooltip--start" : hover > points.length * 0.8 ? "sss-chart-tooltip--end" : ""}`}
          style={{ left: xy[hover].x, top: xy[hover].y - 4 }}
          role="presentation"
        >
          <span className="sss-chart-tooltip__muted">{points[hover].label}</span>
          <span className="sss-chart-tooltip__title">{formatValue(points[hover].value)}</span>
        </div>
      )}
    </div>
  );
}
