import { useControllableState } from "../../../hooks/common/useControllableState";
import { formatChartNumber } from "../core/format";

/**
 * One bar split into parts, e.g. revenue by source. Hovering a part
 * highlights it (the others fade) and shows its value and share. The
 * highlighted part can be controlled, so a legend next to it can drive it.
 *
 *   <SegmentBar
 *     segments={[{ key: "tuition", label: "Tuition", value: 233e6, color: "#0ea7e9" }, …]}
 *     activeKey={key} onActiveKeyChange={setKey}
 *     formatValue={money.compact}
 *   />
 */
export default function SegmentBar({
  segments = [],
  height = 10,
  gap = 3,
  activeKey: activeProp,
  onActiveKeyChange,
  formatValue = (v) => formatChartNumber(v, 1),
  tooltip = true,
  ariaLabel = "Breakdown",
  className = "",
}) {
  const [active, setActive] = useControllableState({ value: activeProp, defaultValue: null, onChange: onActiveKeyChange });
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  const shown = segments.filter((s) => s.value > 0);
  let left = 0;
  const placed = shown.map((s) => {
    const share = total ? (s.value / total) * 100 : 0;
    const item = { ...s, share, left };
    left += share;
    return item;
  });
  const current = placed.find((s) => s.key === active);

  return (
    <div className={`sss-segment-bar ${className}`} onPointerLeave={() => setActive(null)}>
      <div
        className="sss-segment-bar__track"
        style={{ height, gap }}
        role="img"
        aria-label={`${ariaLabel}: ${placed.map((s) => `${s.label} ${s.share.toFixed(0)}%`).join(", ")}`}
      >
        {placed.map((s) => (
          <span
            key={s.key}
            className={`sss-segment-bar__part ${active && active !== s.key ? "sss-segment-bar__part--dim" : ""}`}
            style={{ flexGrow: s.value, background: s.color }}
            onPointerEnter={() => setActive(s.key)}
          />
        ))}
      </div>
      {tooltip && current && (
        <div className="sss-chart-tooltip sss-micro__tip" style={{ left: `${current.left + current.share / 2}%`, top: -4 }} role="presentation">
          <span className="sss-chart-tooltip__muted">{current.label}</span>
          <span className="sss-chart-tooltip__title">
            {formatValue(current.value)} · {current.share.toFixed(1)}%
          </span>
        </div>
      )}
    </div>
  );
}
