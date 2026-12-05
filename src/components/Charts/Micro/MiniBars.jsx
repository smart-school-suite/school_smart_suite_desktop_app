import { useMemo, useState } from "react";
import { useElementSize } from "../../../hooks/common/useElementSize";
import { mix } from "../core/color";
import { formatChartNumber } from "../core/format";

/**
 * Row of small bars for a metric card: no axes, bars in the highlighted
 * range in `color`, the rest in a tint, the hovered one darker with a
 * tooltip.
 *
 *   <MiniBars data={[{ label: "Sep 2026", value: 31e6 }, …]} color="#14b8a6"
 *     highlight={[9, 11]} formatValue={money.compact} ariaLabel="Registration fees collected per month" />
 *
 * data       [{ label, value }] (or plain numbers)
 * highlight  [startIndex, endIndex] in full colour; omit to colour every bar
 * mutedColor colour of the other bars (default: a tint of `color`)
 */
export default function MiniBars({
  data = [],
  height = 44,
  color = "#0ea7e9",
  mutedColor,
  highlight,
  gap = 0.32,
  radius = 2,
  minHeight = 2,
  formatValue = (v) => formatChartNumber(v, 1),
  ariaLabel = "Values",
  className = "",
}) {
  const [ref, { width }] = useElementSize();
  const [hover, setHover] = useState(null);
  const points = useMemo(() => data.map((d, i) => (typeof d === "number" ? { label: String(i + 1), value: d } : d)), [data]);
  const tint = mutedColor ?? mix(color, "#ffffff", 0.68);

  const n = points.length;
  const band = n ? width / n : 0;
  const barW = Math.max(1, band * (1 - gap));
  const peak = Math.max(...points.map((p) => p.value), 0) || 1;
  const inRange = (i) => !highlight || (i >= highlight[0] && i <= highlight[1]);
  const last = n - 1;
  const summary = n
    ? `${ariaLabel}: ${formatValue(points[0].value)} in ${points[0].label}, ${formatValue(points[last].value)} in ${points[last].label}, highest ${formatValue(peak)}`
    : `${ariaLabel}: no data`;

  return (
    <div
      ref={ref}
      className={`sss-micro ${className}`}
      style={{ height }}
      role="img"
      aria-label={summary}
      onPointerMove={(e) => {
        if (!n || !band) return;
        const rect = e.currentTarget.getBoundingClientRect();
        setHover(Math.max(0, Math.min(last, Math.floor((e.clientX - rect.left) / band))));
      }}
      onPointerLeave={() => setHover(null)}
    >
      {width > 0 && (
        <svg width={width} height={height} aria-hidden="true" className="sss-micro__svg">
          {points.map((p, i) => {
            const h = Math.max(minHeight, (Math.max(0, p.value) / peak) * (height - 2));
            const fill = hover === i ? mix(color, "#000000", 0.12) : inRange(i) ? color : tint;
            return (
              <rect
                key={i}
                className="sss-micro__bar"
                x={i * band + (band - barW) / 2}
                y={height - h}
                width={barW}
                height={h}
                rx={Math.min(radius, barW / 2)}
                fill={fill}
              />
            );
          })}
        </svg>
      )}
      {hover !== null && points[hover] && (
        <div
          className={`sss-chart-tooltip sss-micro__tip ${hover < n * 0.2 ? "sss-chart-tooltip--start" : hover > n * 0.8 ? "sss-chart-tooltip--end" : ""}`}
          style={{ left: hover * band + band / 2, top: height - Math.max(minHeight, (Math.max(0, points[hover].value) / peak) * (height - 2)) - 4 }}
          role="presentation"
        >
          <span className="sss-chart-tooltip__muted">{points[hover].label}</span>
          <span className="sss-chart-tooltip__title">{formatValue(points[hover].value)}</span>
        </div>
      )}
    </div>
  );
}
