/**
 * Legend shared by the cartesian charts: one toggle button per series.
 *
 *   <ChartLegend
 *     items={[{ key, label, color, dashed? }]}
 *     hidden={["english"]}
 *     onToggle={(key) => …}          // show / hide a series
 *     onFocusItem={(key | null) => …} // highlight it while hovered or focused
 *     swatch="line"                   // "line" (thin bar) or "square"
 *   />
 */
export default function ChartLegend({ items, hidden = [], onToggle, onFocusItem, swatch = "line", className = "" }) {
  return (
    <div className={`sss-chart-legend ${className}`}>
      {items.map((item) => {
        const off = hidden.includes(item.key);
        const focus = (key) => onFocusItem?.(key);
        return (
          <button
            key={item.key}
            type="button"
            className={`sss-chart-legend__item ${off ? "sss-chart-legend__item--off" : ""}`}
            aria-pressed={!off}
            title={off ? `Show ${item.label}` : `Hide ${item.label}`}
            onClick={() => onToggle?.(item.key)}
            onPointerEnter={() => !off && focus(item.key)}
            onPointerLeave={() => focus(null)}
            onFocus={() => !off && focus(item.key)}
            onBlur={() => focus(null)}
          >
            <span
              className={[
                "sss-chart-legend__swatch",
                swatch === "square" && "sss-chart-legend__swatch--square",
                item.dashed && "sss-chart-legend__swatch--dashed",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{ color: item.color }}
            />
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
