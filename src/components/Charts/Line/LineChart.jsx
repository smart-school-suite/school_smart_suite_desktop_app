import { useCallback, useId, useMemo, useState } from "react";
import { useControllableState } from "../../../hooks/common/useControllableState";
import { useElementSize } from "../../../hooks/common/useElementSize";
import { formatChartNumber } from "../core/format";
import ChartLegend from "../core/ChartLegend";
import { SERIES_COLORS } from "../core/palettes";
import {
  areaPath,
  detectXType,
  labelStep,
  linePath,
  linearScale,
  nearestIndex,
  niceTicks,
  segmentsOf,
} from "./lineModel";
import { tr } from "../../../i18n/T";

const MARGIN = { top: 12, right: 14, bottom: 28, left: 8 };
const CHAR = 6.4; // average width of an axis label character, px

const defaultFormatX = (type) => {
  if (type === "time") {
    const f = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" });
    return (v) => f.format(v);
  }
  if (type === "number") return (v) => formatChartNumber(v, 2);
  return (v) => String(v);
};

/**
 * Smooth line chart for one or more series, with gradient areas.
 *
 *   <LineChart
 *     data={[{ month: "Jan", maths: 42, english: 30 }, …]}
 *     xKey="month"
 *     series={[{ key: "maths", label: "Maths" }, { key: "english", label: "English" }]}
 *   />
 *
 * Data:      data, xKey, series [{ key, label, color?, area?, dashed?, curve? }]
 * Look:      height, curve, area, dots, grid, showXAxis, showYAxis, referenceLines,
 *            highlightRange ([startIndex, endIndex]: soft band behind a stretch, e.g. the selected period)
 * Scale:     yDomain, yTicks, includeZero, formatY, formatX, formatTooltipX, formatValue
 * Behaviour: activeIndex / onActiveIndexChange (sync several charts), restingIndex, hiddenSeries /
 *            onHiddenSeriesChange, onPointClick, legend, tooltip, loading, animate
 * Spotlight: crosshair ("dashed" | "solid" | "none"), tooltipVariant ("side" | "card"),
 *            activeDot ("default" | "ring")
 *
 * Hover (or focus the chart and use ← →) to move the crosshair: every visible
 * series' value at that point shows in one tooltip. Legend items show or
 * hide a series (the y-axis rescales) and highlight it on hover.
 *
 * Full prop reference: src/components/Charts/README.md.
 */
export default function LineChart({
  data = [],
  xKey = "x",
  series: seriesProp = [],

  height = 240,
  curve = "monotone",
  area = true,
  dots = "auto",
  connectNulls = false,
  grid = true,
  showXAxis = true,
  showYAxis = true,
  referenceLines = [],
  highlightRange,

  yDomain,
  yTicks = 5,
  includeZero = true,
  formatY,
  formatX,
  formatTooltipX,
  formatValue,

  legend,
  tooltip = true,
  activeIndex: activeProp,
  defaultActiveIndex = null,
  onActiveIndexChange,
  hiddenSeries: hiddenProp,
  defaultHiddenSeries = [],
  onHiddenSeriesChange,
  onPointClick,
  restingIndex = null,
  crosshair = "dashed",
  tooltipVariant = "side",
  activeDot = "default",

  loading = false,
  animate = true,
  emptyText = "No data to show yet",
  className = "",
  style,
  ariaLabel = "Line chart",
}) {
  const uid = useId().replace(/:/g, "");
  const [wrapRef, { width }] = useElementSize();
  const [active, setActive] = useControllableState({ value: activeProp, defaultValue: defaultActiveIndex, onChange: onActiveIndexChange });
  const [hidden, setHidden] = useControllableState({ value: hiddenProp, defaultValue: defaultHiddenSeries, onChange: onHiddenSeriesChange });
  const [focusSeries, setFocusSeries] = useState(null); // legend hover

  const series = useMemo(
    () => seriesProp.map((s, i) => ({ label: s.key, ...s, color: s.color ?? SERIES_COLORS[i % SERIES_COLORS.length] })),
    [seriesProp]
  );
  const visible = series.filter((s) => !hidden?.includes(s.key));
  const showLegend = legend ?? series.length > 1;
  // Legend hover highlights a series, but never one that has just been hidden.
  const focused = focusSeries && !hidden?.includes(focusSeries) ? focusSeries : null;

  // ---- x ---------------------------------------------------------------------------
  const xValues = useMemo(() => data.map((row) => row[xKey]), [data, xKey]);
  const xType = useMemo(() => detectXType(xValues), [xValues]);
  const fmtX = formatX ?? defaultFormatX(xType);
  const fmtTooltipX = useMemo(() => {
    if (formatTooltipX) return formatTooltipX;
    if (xType !== "time") return fmtX;
    // Tooltips have room for the full date: "Tue, 14 Oct 2026".
    const f = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    return (v) => f.format(v);
  }, [formatTooltipX, xType, fmtX]);
  const fmtValue = useCallback((v) => (formatValue ? formatValue(v) : formatChartNumber(v, 2)), [formatValue]);

  // ---- y ---------------------------------------------------------------------------
  const yScaleInfo = useMemo(() => {
    const values = [];
    for (const row of data) for (const s of visible) {
      const v = row[s.key];
      if (v !== null && v !== undefined && Number.isFinite(Number(v))) values.push(Number(v));
    }
    for (const line of referenceLines) if (Number.isFinite(line.y)) values.push(line.y);
    let lo = values.length ? Math.min(...values) : 0;
    let hi = values.length ? Math.max(...values) : 100;
    if (includeZero) lo = Math.min(0, lo);
    if (yDomain?.[0] !== undefined && yDomain[0] !== "auto") lo = yDomain[0];
    if (yDomain?.[1] !== undefined && yDomain[1] !== "auto") hi = yDomain[1];
    const nice = niceTicks(lo, hi, yTicks);
    // A fixed end stays exactly where it was asked to be.
    const min = yDomain?.[0] !== undefined && yDomain[0] !== "auto" ? yDomain[0] : nice.min;
    const max = yDomain?.[1] !== undefined && yDomain[1] !== "auto" ? yDomain[1] : nice.max;
    return { min, max, ticks: nice.ticks.filter((t) => t >= min - 1e-9 && t <= max + 1e-9) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, visible.map((s) => s.key).join("|"), referenceLines, includeZero, yDomain?.[0], yDomain?.[1], yTicks]);
  const fmtY = formatY ?? ((v) => formatChartNumber(v, 2));

  // ---- layout ------------------------------------------------------------------------
  const yLabelWidth = showYAxis ? Math.max(...yScaleInfo.ticks.map((t) => String(fmtY(t)).length), 1) * CHAR + 10 : 0;
  const m = { ...MARGIN, left: MARGIN.left + yLabelWidth, bottom: showXAxis ? MARGIN.bottom : 8 };
  const plotW = Math.max(0, width - m.left - m.right);
  const plotH = Math.max(0, height - m.top - m.bottom);
  const yScale = linearScale(yScaleInfo.min, yScaleInfo.max, m.top + plotH, m.top);
  const baseline = yScale(Math.max(yScaleInfo.min, Math.min(0, yScaleInfo.max)));

  const xs = useMemo(() => {
    const n = data.length;
    if (!n || !plotW) return [];
    const pad = Math.min(12, plotW / 8);
    if (xType === "category") {
      return n === 1 ? [m.left + plotW / 2] : xValues.map((_, i) => m.left + pad + (i * (plotW - 2 * pad)) / (n - 1));
    }
    const nums = xValues.map((v) => (v instanceof Date ? v.getTime() : Number(v)));
    const lo = Math.min(...nums);
    const hi = Math.max(...nums);
    const scale = linearScale(lo, hi === lo ? lo + 1 : hi, m.left + pad, m.left + plotW - pad);
    return nums.map(scale);
  }, [data.length, plotW, xType, xValues, m.left]);

  const lines = useMemo(
    () =>
      series.map((s) => {
        const points = data.map((row, i) => {
          const raw = row[s.key];
          const value = raw === null || raw === undefined || !Number.isFinite(Number(raw)) ? null : Number(raw);
          return { x: xs[i], y: value === null ? null : yScale(value), value, index: i };
        });
        return { ...s, points, segments: segmentsOf(points, connectNulls) };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, data, xs, yScaleInfo, plotH, connectNulls]
  );

  const showDots = dots === "auto" ? data.length <= 30 && plotW / Math.max(1, data.length) >= 14 : Boolean(dots);
  const longestX = Math.max(1, ...xValues.map((v) => String(fmtX(v)).length));
  const xEvery = labelStep(data.length, plotW, longestX);
  const hasData = data.length > 0 && visible.some((s) => data.some((row) => row[s.key] !== null && row[s.key] !== undefined));

  // ---- interaction -------------------------------------------------------------
  const hoverIndex = active !== null && active !== undefined && active < data.length ? active : null;
  // The resting point stays spotlighted while nobody is hovering ("last", "max", "min" or an index).
  const restIndex = useMemo(() => {
    if (restingIndex === null || restingIndex === undefined || !data.length) return null;
    if (typeof restingIndex === "number") return restingIndex < data.length ? restingIndex : null;
    const key = visible[0]?.key;
    const idx = data.map((row, i) => ({ i, v: row[key] })).filter((p) => p.v !== null && p.v !== undefined);
    if (!idx.length) return null;
    if (restingIndex === "last") return idx[idx.length - 1].i;
    const pick = restingIndex === "min" ? (a, b) => (b.v < a.v ? b : a) : (a, b) => (b.v > a.v ? b : a);
    return idx.reduce(pick).i;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restingIndex, data, visible[0]?.key]);
  const activeIndex = hoverIndex ?? restIndex;
  const moveTo = (index) => setActive(index);

  // Point under the pointer (null outside the plot). Clicks use it too, so a
  // click right after a fast move never acts on a stale hover.
  const indexAt = (event) => {
    if (loading || !xs.length) return null;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    if (px < m.left - 12 || px > m.left + plotW + 12) return null;
    return nearestIndex(xs, px);
  };
  const handlePointerMove = (event) => moveTo(indexAt(event));

  const handleKeyDown = (event) => {
    if (loading || !data.length) return;
    const last = data.length - 1;
    const current = activeIndex ?? -1;
    const next = {
      ArrowRight: Math.min(last, current + 1),
      ArrowLeft: current < 0 ? last : Math.max(0, current - 1),
      Home: 0,
      End: last,
    }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      moveTo(next);
    } else if (event.key === "Escape") {
      moveTo(null);
    } else if ((event.key === "Enter" || event.key === " ") && onPointClick && activeIndex !== null) {
      event.preventDefault();
      onPointClick(data[activeIndex], activeIndex);
    }
  };

  const toggleSeries = (key) => {
    const isHidden = hidden?.includes(key);
    // Keep at least one series on screen.
    if (!isHidden && visible.length <= 1) return;
    setHidden(isHidden ? hidden.filter((k) => k !== key) : [...(hidden ?? []), key]);
  };

  const describePoint = (index) =>
    `${fmtTooltipX(xValues[index])}: ${visible
      .map((s) => `${s.label} ${data[index][s.key] === null || data[index][s.key] === undefined ? "no data" : fmtValue(Number(data[index][s.key]))}`)
      .join(", ")}`;

  // ---- tooltip -----------------------------------------------------------------
  let tooltipNode = null;
  if (tooltip && activeIndex !== null && !loading && xs.length) {
    const x = xs[activeIndex];
    const rows = visible.map((s) => {
      const raw = data[activeIndex][s.key];
      return { ...s, value: raw === null || raw === undefined ? null : Number(raw) };
    });
    const content =
      typeof tooltip === "function" ? (
        tooltip({ index: activeIndex, row: data[activeIndex], x: xValues[activeIndex], series: rows, formatValue: fmtValue })
      ) : (
        <>
          <span className="sss-chart-tooltip__muted">{fmtTooltipX(xValues[activeIndex])}</span>
          {rows.map((s) => (
            <span key={s.key} className="sss-chart-tooltip__row">
              <span className="sss-chart-tooltip__dot" style={{ background: s.color }} />
              <span className="sss-chart-tooltip__label">{s.label}</span>
              <span className="sss-chart-tooltip__value">{s.value === null ? "—" : fmtValue(s.value)}</span>
            </span>
          ))}
        </>
      );
    if (tooltipVariant === "card") {
      // White card above the highest active point; beside it (away from the nearer edge)
      // when there's no room above, so it never covers the stem or the curve below.
      const ys = lines.filter((l) => !hidden?.includes(l.key)).map((l) => l.points[activeIndex]?.y).filter((y) => y !== null && y !== undefined);
      const topY = ys.length ? Math.min(...ys) : m.top + plotH / 2;
      const below = topY - m.top < 78;
      const across = (x - m.left) / Math.max(1, plotW);
      const lean = across < 0.15 ? "start" : across > 0.85 ? "end" : "center";
      const peak = Math.max(Math.abs(yScaleInfo.max), Math.abs(yScaleInfo.min)) || 1;
      const cardContent =
        typeof tooltip === "function" ? (
          content
        ) : rows.length === 1 ? (
          <>
            <span className="sss-chart-card-tip__value">{rows[0].value === null ? "—" : fmtValue(rows[0].value)}</span>
            <span className="sss-chart-card-tip__label">{rows[0].label}</span>
            <span className="sss-chart-card-tip__bar" style={{ color: rows[0].color }}>
              <span style={{ width: `${Math.max(0, Math.min(100, ((rows[0].value ?? 0) / peak) * 100))}%` }} />
            </span>
          </>
        ) : (
          <>
            <span className="sss-chart-card-tip__label">{fmtTooltipX(xValues[activeIndex])}</span>
            {rows.map((r) => (
              <span key={r.key} className="sss-chart-tooltip__row">
                <span className="sss-chart-tooltip__dot" style={{ background: r.color }} />
                <span className="sss-chart-card-tip__label">{r.label}</span>
                <span className="sss-chart-tooltip__value">{r.value === null ? "—" : fmtValue(r.value)}</span>
              </span>
            ))}
          </>
        );
      const side = across < 0.5 ? "right" : "left";
      const sideTop = Math.min(Math.max(topY, m.top + 42), m.top + plotH - 42);
      tooltipNode = (
        <div
          className={`sss-chart-card-tip ${below ? `sss-chart-card-tip--side-${side}` : `sss-chart-card-tip--${lean}`}`}
          role="presentation"
          style={{ left: x, top: below ? sideTop : topY - 18 }}
        >
          {cardContent}
        </div>
      );
    } else {
      const right = (x - m.left) / Math.max(1, plotW) < 0.6;
      tooltipNode = (
        <div
          className={`sss-chart-tooltip sss-chart-tooltip--side sss-chart-tooltip--side-${right ? "right" : "left"}`}
          role="presentation"
          style={{ left: x, top: m.top }}
        >
          {content}
        </div>
      );
    }
  }

  // ---- render ------------------------------------------------------------------
  const classes = ["sss-line", animate && "sss-line--animate", loading && "sss-line--loading", focused && "sss-line--focus", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} style={style}>
      <div
        ref={wrapRef}
        className="sss-line__stage"
        style={{ height }}
        tabIndex={loading ? -1 : 0}
        role="group"
        aria-label={tr("{{ariaLabel}}. Use the left and right arrow keys to read each point.", { ariaLabel })}
        aria-busy={loading || undefined}
        onKeyDown={handleKeyDown}
        onBlur={() => activeProp === undefined && moveTo(null)}
      >
        {width > 0 && (
          <svg
            width={width}
            height={height}
            className="sss-line__svg"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => moveTo(null)}
            onClick={
              onPointClick
                ? (event) => {
                    const index = indexAt(event);
                    if (index !== null) onPointClick(data[index], index);
                  }
                : undefined
            }
            style={{ cursor: onPointClick ? "pointer" : undefined }}
            aria-hidden="true"
          >
            <defs>
              {lines.map((line) => (
                <linearGradient key={line.key} id={`line-area-${uid}-${line.key}`} x1="0" y1={m.top} x2="0" y2={baseline} gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor={line.color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={line.color} stopOpacity={0.02} />
                </linearGradient>
              ))}
              <clipPath id={`line-clip-${uid}`}>
                <rect x={m.left - 6} y={m.top - 6} width={plotW + 12} height={plotH + 12} />
              </clipPath>
            </defs>

            {/* grid + y axis */}
            {yScaleInfo.ticks.map((t) => (
              <g key={t}>
                {grid && <line className="sss-line__grid" x1={m.left} x2={m.left + plotW} y1={yScale(t)} y2={yScale(t)} />}
                {showYAxis && !loading && (
                  <text className="sss-line__axis-text" x={m.left - 10} y={yScale(t)} textAnchor="end" dominantBaseline="middle">
                    {fmtY(t)}
                  </text>
                )}
              </g>
            ))}
            {showXAxis && <line className="sss-line__baseline" x1={m.left} x2={m.left + plotW} y1={m.top + plotH} y2={m.top + plotH} />}

            {/* x axis labels */}
            {showXAxis && !loading &&
              xs.map((x, i) =>
                i % xEvery === 0 ? (
                  <text
                    key={i}
                    className={`sss-line__axis-text ${activeIndex === i ? "sss-line__axis-text--active" : ""}`}
                    x={x}
                    y={m.top + plotH + 18}
                    textAnchor="middle"
                  >
                    {fmtX(xValues[i])}
                  </text>
                ) : null
              )}

            {loading ? (
              <path
                className="sss-line__skeleton"
                d={linePath(
                  Array.from({ length: 9 }, (_, i) => ({
                    x: m.left + (i * plotW) / 8,
                    y: m.top + plotH * (0.55 + 0.22 * Math.sin(i * 1.3)),
                  }))
                )}
              />
            ) : !hasData ? (
              <text className="sss-line__empty" x={m.left + plotW / 2} y={m.top + plotH / 2} textAnchor="middle" dominantBaseline="middle">
                {emptyText}
              </text>
            ) : (
              <g clipPath={`url(#line-clip-${uid})`}>
                {/* soft band behind a stretch of points (the selected period) */}
                {highlightRange && xs.length > 0 && (() => {
                  const [a, b] = [Math.max(0, highlightRange[0]), Math.min(xs.length - 1, highlightRange[1])];
                  if (a > b) return null;
                  const left = a > 0 ? (xs[a - 1] + xs[a]) / 2 : m.left;
                  const right = b < xs.length - 1 ? (xs[b] + xs[b + 1]) / 2 : m.left + plotW;
                  return <rect className="sss-line__band" x={left} y={m.top} width={right - left} height={plotH} rx={8} fill={visible[0]?.color} />;
                })()}

                {/* reference lines (pass mark, target…) */}
                {referenceLines.map((ref) => (
                  <g key={`${ref.y}-${ref.label}`} className="sss-line__reference">
                    <line x1={m.left} x2={m.left + plotW} y1={yScale(ref.y)} y2={yScale(ref.y)} style={ref.color ? { stroke: ref.color } : undefined} />
                    {ref.label && (
                      <text x={m.left + plotW - 4} y={yScale(ref.y) - 6} textAnchor="end" style={ref.color ? { fill: ref.color } : undefined}>
                        {ref.label}
                      </text>
                    )}
                  </g>
                ))}

                {/* areas under the lines, then the lines on top */}
                {lines.map((line) =>
                  hidden?.includes(line.key) || (line.area ?? area) === false
                    ? null
                    : line.segments.map((seg, i) => (
                        <path
                          key={`${line.key}-area-${i}`}
                          className={`sss-line__area ${focused && focused !== line.key ? "sss-line__series--dim" : ""}`}
                          d={areaPath(seg, baseline, line.curve ?? curve)}
                          fill={`url(#line-area-${uid}-${line.key})`}
                        />
                      ))
                )}
                {lines.map((line) =>
                  hidden?.includes(line.key)
                    ? null
                    : line.segments.map((seg, i) => (
                        <path
                          key={`${line.key}-line-${i}`}
                          className={`sss-line__path ${line.dashed ? "sss-line__path--dashed" : ""} ${
                            focused && focused !== line.key ? "sss-line__series--dim" : ""
                          }`}
                          d={linePath(seg, line.curve ?? curve)}
                          stroke={line.color}
                          pathLength={line.dashed ? undefined : 1}
                        />
                      ))
                )}

                {/* crosshair */}
                {activeIndex !== null && crosshair === "dashed" && (
                  <line className="sss-line__crosshair" x1={xs[activeIndex]} x2={xs[activeIndex]} y1={m.top} y2={m.top + plotH} />
                )}
                {activeIndex !== null && crosshair === "solid" && (() => {
                  // A solid stem from the highest active point down to the axis, fading out.
                  const lead = lines.find((l) => !hidden?.includes(l.key) && l.points[activeIndex]?.y !== null);
                  if (!lead) return null;
                  const top = Math.min(...lines.filter((l) => !hidden?.includes(l.key)).map((l) => l.points[activeIndex]?.y ?? Infinity));
                  const bottom = m.top + plotH;
                  return (
                    <>
                      <defs>
                        <linearGradient id={`line-stem-${uid}`} x1="0" x2="0" y1={top} y2={bottom} gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor={lead.color} stopOpacity={1} />
                          <stop offset="100%" stopColor={lead.color} stopOpacity={0.35} />
                        </linearGradient>
                      </defs>
                      <line className="sss-line__stem" x1={xs[activeIndex]} x2={xs[activeIndex]} y1={top} y2={bottom} stroke={`url(#line-stem-${uid})`} />
                    </>
                  );
                })()}

                {/* points */}
                {lines.map((line) =>
                  hidden?.includes(line.key) ? null : (
                    <g key={`${line.key}-dots`} className={focused && focused !== line.key ? "sss-line__series--dim" : ""}>
                      {line.points.map((p) => {
                        if (p.y === null) return null;
                        const isActive = activeIndex === p.index;
                        if (!showDots && !isActive) return null;
                        if (isActive && activeDot === "ring") {
                          return (
                            <g key={p.index} className="sss-line__ring">
                              <circle cx={p.x} cy={p.y} r={12} fill={line.color} opacity={0.16} />
                              <circle cx={p.x} cy={p.y} r={6.5} fill={line.color} className="sss-line__ring-core" />
                            </g>
                          );
                        }
                        return (
                          <circle
                            key={p.index}
                            className={`sss-line__dot ${isActive ? "sss-line__dot--active" : ""}`}
                            cx={p.x}
                            cy={p.y}
                            r={isActive ? 5 : 3}
                            stroke={line.color}
                          />
                        );
                      })}
                    </g>
                  )
                )}
              </g>
            )}
          </svg>
        )}
        {tooltipNode}
        <span className="visually-hidden" aria-live="polite">
          {hoverIndex !== null && !loading ? describePoint(hoverIndex) : ""}
        </span>
      </div>

      {showLegend && !loading && (
        <ChartLegend items={series} hidden={hidden ?? []} onToggle={toggleSeries} onFocusItem={setFocusSeries} />
      )}

      {/* The numbers behind the chart, for screen readers. A table grows to fit
          its rows, so it hides inside a div that keeps the 1px box (otherwise
          the invisible rows still stretch the page and add a scrollbar). */}
      {!loading && hasData && (
        <div className="visually-hidden">
          <table>
            <caption>{ariaLabel}</caption>
            <thead>
              <tr>
                <th scope="col">{xKey}</th>
                {visible.map((s) => (
                  <th key={s.key} scope="col">{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i}>
                  <th scope="row">{fmtTooltipX(xValues[i])}</th>
                  {visible.map((s) => (
                    <td key={s.key}>{row[s.key] === null || row[s.key] === undefined ? "—" : fmtValue(Number(row[s.key]))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
