import { useCallback, useId, useMemo, useState } from "react";
import { useControllableState } from "../../../hooks/common/useControllableState";
import { useDarkMode } from "../../../hooks/common/useDarkMode";
import { useElementSize } from "../../../hooks/common/useElementSize";
import ChartLegend from "../core/ChartLegend";
import { luminance, mix, readableTextColor } from "../core/color";
import { formatChartNumber } from "../core/format";
import { SERIES_COLORS } from "../core/palettes";
import { labelStep, linearScale, nearestIndex, niceTicks } from "../core/scale";
import { bandLayout, barPath, extent, groupRuns, mean, resolveIndex, spans, stepPaths, subBands } from "./barModel";

const MARGIN = { top: 12, right: 8, bottom: 30, left: 8 };
const CHAR = 6.4; // average width of an axis label character, px
const VALUE_CHAR = 6.2; // …and of a value label
const SURFACE = { light: "#ffffff", dark: "#1a1a1a" }; // card background, for muted / tinted colours
const LIGHT = "#ffffff";

const dateShort = new Intl.DateTimeFormat(undefined, { day: "2-digit", month: "short" });
const dateLong = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const keyOf = (v) => (v instanceof Date ? v.getTime() : v);
const isValue = (v) => v !== null && v !== undefined && Number.isFinite(Number(v));

/**
 * Bar chart engine: one or more series as grouped or stacked bars, or a
 * stepped histogram, with a spotlight on the bar being read.
 *
 *   <BarChart
 *     data={[{ month: "Jan", fees: 420 }, …]}
 *     xKey="month"
 *     series={[{ key: "fees", label: "Fees" }]}
 *   />
 *
 * Data:      data, xKey, series [{ key, label, color, negativeColor, mutedColor, mutedNegativeColor }],
 *            stacked, groupBy (cluster rows under one axis label: weeks → months)
 * Look:      shape ("bar" | "step"), height, barRadius (px | "full"), barPadding, maxBarWidth,
 *            minBarWidth, groupGap, grid, showXAxis, showYAxis, xTickInterval, referenceLines
 *            ([{ y: number | "average", label, color, variant: "dashed" | "pill" }])
 * Scale:     yDomain, yTicks, includeZero, formatY, formatX, formatGroup, formatTooltipX, formatValue
 * Spotlight: emphasis ("dim" | "mute" | "lighten" | "none"), highlight ("bar" | "group"),
 *            valueLabels ("none" | "active" | "all"), activeLabel ("bold" | "pill" | "color" | "none"),
 *            hoverBand, highlightRange ([startIndex, endIndex]: soft band behind a stretch of bars), barPattern ("none" | "hatch"), activeLine (dashed line at the spotlighted value),
 *            tooltip, tooltipVariant ("dark" | "card" | "stat"), tooltipTrigger ("hover" | "spotlight")
 * State:     activeIndex / onActiveIndexChange (hover, sync charts), selectable + selectedIndex /
 *            onSelectedIndexChange (click to pin), restingIndex, hiddenSeries / onHiddenSeriesChange
 * Other:     onBarClick, legend, loading, animate, emptyText, ariaLabel
 *
 * The spotlighted bar is the hovered one, else the selected one, else the
 * resting one. Focus the chart and use ← → / Home / End to read the bars;
 * Enter selects (when `selectable`) and calls `onBarClick`.
 *
 * Full prop reference: src/components/Charts/README.md.
 */
export default function BarChart({
  data = [],
  xKey = "x",
  series: seriesProp = [],
  stacked = false,
  groupBy,
  formatGroup,

  shape = "bar",
  height = 240,
  barRadius = 6,
  barPadding = 0.3,
  maxBarWidth = 48,
  minBarWidth = 2,
  groupGap = 0.8,
  grid = true,
  showXAxis = true,
  showYAxis = true,
  xTickInterval,
  referenceLines = [],

  yDomain,
  yTicks = 5,
  includeZero = true,
  formatY,
  formatX,
  formatTooltipX,
  formatValue,

  emphasis = "dim",
  highlight = "bar",
  valueLabels = "none",
  activeLabel = "bold",
  hoverBand = false,
  highlightRange,
  barPattern = "none",
  activeLine = false,
  tooltip = true,
  tooltipVariant = "dark",
  tooltipTrigger = "hover",

  activeIndex: activeProp,
  defaultActiveIndex = null,
  onActiveIndexChange,
  selectable = false,
  selectedIndex: selectedProp,
  defaultSelectedIndex = null,
  onSelectedIndexChange,
  restingIndex = null,
  hiddenSeries: hiddenProp,
  defaultHiddenSeries = [],
  onHiddenSeriesChange,
  onBarClick,
  legend,

  loading = false,
  animate = true,
  emptyText = "No data to show yet",
  className = "",
  style,
  ariaLabel = "Bar chart",
}) {
  const uid = useId().replace(/:/g, "");
  const dark = useDarkMode();
  const surface = dark ? SURFACE.dark : SURFACE.light;
  const [wrapRef, { width }] = useElementSize();
  const [active, setActive] = useControllableState({ value: activeProp, defaultValue: defaultActiveIndex, onChange: onActiveIndexChange });
  const [selected, setSelected] = useControllableState({ value: selectedProp, defaultValue: defaultSelectedIndex, onChange: onSelectedIndexChange });
  const [hidden, setHidden] = useControllableState({ value: hiddenProp, defaultValue: defaultHiddenSeries, onChange: onHiddenSeriesChange });
  const [focusSeries, setFocusSeries] = useState(null); // legend hover

  const series = useMemo(
    () =>
      seriesProp.map((s, i) => {
        const color = s.color ?? SERIES_COLORS[i % SERIES_COLORS.length];
        const negativeColor = s.negativeColor ?? color;
        const fade = dark ? 0.7 : 0.8;
        return {
          label: s.key,
          ...s,
          color,
          negativeColor,
          mutedColor: s.mutedColor ?? mix(color, surface, fade),
          mutedNegativeColor: s.mutedNegativeColor ?? mix(negativeColor, surface, fade),
        };
      }),
    [seriesProp, surface, dark]
  );
  const isStep = shape === "step";
  const visible = series.filter((s) => !hidden?.includes(s.key));
  // A histogram draws one series; bars draw every visible one.
  const drawn = isStep ? visible.slice(0, 1) : visible;
  const drawnKeys = drawn.map((s) => s.key);
  const drawnSig = drawnKeys.join("|");
  const showLegend = !isStep && (legend ?? series.length > 1);
  const focused = focusSeries && !hidden?.includes(focusSeries) ? focusSeries : null;

  // ---- x ---------------------------------------------------------------------------
  const xValues = useMemo(() => data.map((row) => row[xKey]), [data, xKey]);
  const fmtX = formatX ?? ((v) => (v instanceof Date ? dateShort.format(v) : String(v)));
  const fmtTooltipX = formatTooltipX ?? ((v) => (v instanceof Date ? dateLong.format(v) : fmtX(v)));
  const fmtValue = useCallback((v) => (formatValue ? formatValue(v) : formatChartNumber(v, 2)), [formatValue]);
  const fmtY = formatY ?? ((v) => formatChartNumber(v, 2));

  // Rows clustered under one label (weeks of a month): raw group value per row, and its runs.
  const groupValues = groupBy && !isStep ? data.map((row, i) => (typeof groupBy === "function" ? groupBy(row, i) : row[groupBy])) : null;
  const groupSig = groupValues ? groupValues.map(keyOf).join("|") : "";
  const groupKeys = useMemo(() => (groupSig ? groupSig.split("|") : null), [groupSig]);
  const runs = useMemo(() => (groupKeys ? groupRuns(groupKeys) : null), [groupKeys]);
  const fmtGroup = formatGroup ?? fmtX;
  // Tooltip / screen-reader heading for a row: "Feb · W6" when rows are grouped.
  const headingOf = (i) =>
    formatTooltipX || !groupValues ? fmtTooltipX(xValues[i]) : `${fmtGroup(groupValues[i])} · ${fmtTooltipX(xValues[i])}`;

  // ---- values -----------------------------------------------------------------------
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = useMemo(() => spans(data, drawnKeys, stacked && !isStep), [data, drawnSig, stacked, isStep]);
  const refs = useMemo(
    () =>
      referenceLines
        .map((ref) => {
          const auto = ref.y === "average" || ref.y === "mean";
          const y = auto ? mean(data, drawnKeys[0]) : ref.y;
          if (!Number.isFinite(y)) return null;
          const label = typeof ref.label === "function" ? ref.label(y) : ref.label ?? (auto ? `Avg ${fmtValue(y)}` : undefined);
          return { ...ref, y, label, variant: ref.variant ?? "dashed" };
        })
        .filter(Boolean),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [referenceLines, data, drawnSig, fmtValue]
  );

  // ---- y ---------------------------------------------------------------------------
  const yScaleInfo = useMemo(() => {
    const ext = extent(rows, drawnKeys);
    let lo = ext ? ext[0] : 0;
    let hi = ext ? ext[1] : 100;
    for (const ref of refs) {
      lo = Math.min(lo, ref.y);
      hi = Math.max(hi, ref.y);
    }
    if (includeZero) {
      lo = Math.min(0, lo);
      hi = Math.max(0, hi);
    }
    const fixedLo = yDomain?.[0] !== undefined && yDomain[0] !== "auto";
    const fixedHi = yDomain?.[1] !== undefined && yDomain[1] !== "auto";
    if (fixedLo) lo = yDomain[0];
    if (fixedHi) hi = yDomain[1];
    const nice = niceTicks(lo, hi, yTicks);
    const min = fixedLo ? yDomain[0] : nice.min;
    const max = fixedHi ? yDomain[1] : nice.max;
    return { min, max, ticks: nice.ticks.filter((t) => t >= min - 1e-9 && t <= max + 1e-9) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, drawnSig, refs, includeZero, yDomain?.[0], yDomain?.[1], yTicks]);

  // ---- layout ------------------------------------------------------------------------
  const yLabelWidth = showYAxis ? Math.max(...yScaleInfo.ticks.map((t) => String(fmtY(t)).length), 1) * CHAR + 10 : 0;
  const m = {
    top: MARGIN.top + (valueLabels !== "none" ? 14 : 0),
    right: MARGIN.right,
    bottom: showXAxis ? MARGIN.bottom : 8,
    left: MARGIN.left + yLabelWidth,
  };
  const plotW = Math.max(0, width - m.left - m.right);
  const plotH = Math.max(0, height - m.top - m.bottom);
  const yScale = linearScale(yScaleInfo.min, yScaleInfo.max, m.top + plotH, m.top);
  const zero = Math.max(yScaleInfo.min, Math.min(0, yScaleInfo.max));
  const base = yScale(zero);

  const bands = useMemo(
    () =>
      bandLayout({
        count: data.length,
        start: m.left,
        width: plotW,
        padding: isStep ? 0 : barPadding,
        maxBar: isStep ? Infinity : maxBarWidth,
        minBar: isStep ? 0 : minBarWidth,
        groups: groupKeys,
        groupGap,
      }),
    [data.length, m.left, plotW, isStep, barPadding, maxBarWidth, minBarWidth, groupKeys, groupGap]
  );
  const centers = useMemo(() => bands.map((b) => b.center), [bands]);

  // One drawn bar per row and series: geometry, sign and whether it caps its stack.
  const bars = useMemo(() => {
    if (isStep) return [];
    const slots = stacked ? 1 : drawn.length;
    return bands.map((band, i) => {
      const subs = subBands(band, slots);
      const row = rows[i];
      const topUp = stacked ? [...drawnKeys].reverse().find((k) => row[k].value !== null && row[k].value >= 0) : null;
      const topDown = stacked ? [...drawnKeys].reverse().find((k) => row[k].value !== null && row[k].value < 0) : null;
      return drawn.map((s, k) => {
        const span = row[s.key];
        const sub = subs[stacked ? 0 : k];
        const neg = span.value !== null && span.value < 0;
        return {
          series: s,
          value: span.value,
          neg,
          x: sub.x,
          width: sub.width,
          y0: yScale(span.from),
          y1: yScale(span.to),
          cap: !stacked || s.key === (neg ? topDown : topUp),
        };
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStep, stacked, bands, rows, drawnSig, series, yScaleInfo, plotH, m.top]);

  const hasData = data.length > 0 && drawn.some((s) => data.some((row) => isValue(row[s.key])));
  const longestX = Math.max(1, ...xValues.map((v) => String(fmtX(v)).length));
  const xEvery = xTickInterval ?? labelStep(data.length, plotW, longestX);

  // ---- spotlight ------------------------------------------------------------------
  const valid = (i) => (i !== null && i !== undefined && i >= 0 && i < data.length ? i : null);
  const hoverIndex = valid(active);
  const selectedIndex = valid(selected);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const restIndex = useMemo(() => resolveIndex(restingIndex, data, drawnKeys[0]), [restingIndex, data, drawnSig]);
  const spot = hoverIndex ?? selectedIndex ?? restIndex;
  const spotRun = spot !== null && runs ? runs.find((r) => spot >= r.start && spot <= r.end) : null;
  const spotRange = spot === null ? null : highlight === "group" && spotRun ? spotRun : { start: spot, end: spot };
  const inSpot = (i) => spotRange !== null && i >= spotRange.start && i <= spotRange.end;

  const colorOf = (bar) => (bar.neg ? bar.series.negativeColor : bar.series.color);
  const fillOf = (bar, i) => {
    const color = colorOf(bar);
    if (spotRange === null) return color;
    if (emphasis === "mute" && !inSpot(i)) return bar.neg ? bar.series.mutedNegativeColor : bar.series.mutedColor;
    if (emphasis === "lighten" && inSpot(i)) return mix(color, LIGHT, dark ? 0.28 : 0.38);
    return color;
  };
  const dimmed = (i) => emphasis === "dim" && spotRange !== null && !inSpot(i);

  // ---- interaction -------------------------------------------------------------
  const moveTo = (index) => setActive(index);

  // Row under the pointer (null outside the plot). Clicks use it too, so a
  // click right after a fast move never acts on a stale hover.
  const indexAt = (event) => {
    if (loading || !centers.length) return null;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    if (px < m.left - 6 || px > m.left + plotW + 6 || py > m.top + plotH + m.bottom) return null;
    return nearestIndex(centers, px);
  };
  const handlePointerMove = (event) => moveTo(indexAt(event));

  const activate = (index) => {
    if (index === null) return;
    if (selectable) setSelected(index === selectedIndex ? null : index);
    onBarClick?.(data[index], index);
  };

  const handleKeyDown = (event) => {
    if (loading || !data.length) return;
    const last = data.length - 1;
    const current = hoverIndex ?? spot ?? -1;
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
    } else if ((event.key === "Enter" || event.key === " ") && (selectable || onBarClick)) {
      event.preventDefault();
      activate(hoverIndex ?? spot);
    }
  };

  const toggleSeries = (key) => {
    const isHidden = hidden?.includes(key);
    if (!isHidden && visible.length <= 1) return; // keep one series on screen
    setHidden(isHidden ? hidden.filter((k) => k !== key) : [...(hidden ?? []), key]);
  };

  const valueText = (row, s) => (isValue(row[s.key]) ? fmtValue(Number(row[s.key])) : "no data");
  const describe = (index) =>
    `${headingOf(index)}: ${drawn.map((s) => (drawn.length > 1 ? `${s.label} ` : "") + valueText(data[index], s)).join(", ")}${
      index === selectedIndex ? " (selected)" : ""
    }`;

  // Top of the bars (or histogram step) at a row: where tooltips and labels anchor.
  const topAt = (i) => {
    if (isStep) {
      const v = rows[i]?.[drawnKeys[0]]?.value;
      return v === null || v === undefined ? base : Math.min(base, yScale(v));
    }
    const ys = (bars[i] ?? []).filter((b) => b.value !== null).flatMap((b) => [b.y0, b.y1]);
    return ys.length ? Math.min(...ys) : base;
  };

  // ---- tooltip -----------------------------------------------------------------
  // "spotlight" keeps the tooltip on the resting / selected bar too, not only while hovering.
  const tipIndex = tooltipTrigger === "spotlight" ? spot : hoverIndex;
  let tooltipNode = null;
  if (tooltip && tipIndex !== null && !loading && hasData && centers.length) {
    const i = tipIndex;
    const x = centers[i];
    const topY = topAt(i);
    const list = drawn.map((s) => ({ key: s.key, label: s.label, color: isValue(data[i][s.key]) && data[i][s.key] < 0 ? s.negativeColor : s.color, value: isValue(data[i][s.key]) ? Number(data[i][s.key]) : null }));
    const across = (x - m.left) / Math.max(1, plotW);
    const lean = across < 0.12 ? "start" : across > 0.88 ? "end" : "center";
    const custom = typeof tooltip === "function" ? tooltip({ index: i, row: data[i], x: xValues[i], series: list, formatValue: fmtValue }) : null;

    if (tooltipVariant === "stat") {
      // Small heading over a large value, above the bar (beside it when the bar reaches the top).
      const beside = topY - m.top < 62;
      const side = across < 0.5 ? "right" : "left";
      tooltipNode = (
        <div
          className={`sss-chart-card-tip sss-chart-card-tip--stat ${beside ? `sss-chart-card-tip--side-${side}` : `sss-chart-card-tip--${lean}`}`}
          role="presentation"
          style={{ left: beside ? x + (side === "right" ? 1 : -1) * (bands[i].width / 2) : x, top: beside ? Math.min(Math.max(topY + 24, m.top + 30), m.top + plotH - 30) : topY - 10 }}
        >
          {custom ?? (
            <>
              <span className="sss-chart-card-tip__label">{headingOf(i)}</span>
              {list.map((r) => (
                <span key={r.key} className="sss-chart-card-tip__value">
                  {list.length > 1 && <span className="sss-chart-tooltip__dot" style={{ background: r.color }} />}
                  {r.value === null ? "—" : fmtValue(r.value)}
                </span>
              ))}
            </>
          )}
        </div>
      );
    } else if (tooltipVariant === "card") {
      const peak = Math.max(Math.abs(yScaleInfo.max), Math.abs(yScaleInfo.min)) || 1;
      const beside = topY - m.top < 78;
      const side = across < 0.5 ? "right" : "left";
      tooltipNode = (
        <div
          className={`sss-chart-card-tip ${beside ? `sss-chart-card-tip--side-${side}` : `sss-chart-card-tip--${lean}`}`}
          role="presentation"
          style={{ left: beside ? x + (side === "right" ? 1 : -1) * (bands[i].width / 2) : x, top: beside ? Math.min(Math.max(topY, m.top + 42), m.top + plotH - 42) : topY - 12 }}
        >
          {custom ??
            (list.length === 1 ? (
              <>
                <span className="sss-chart-card-tip__value">{list[0].value === null ? "—" : fmtValue(list[0].value)}</span>
                <span className="sss-chart-card-tip__label">
                  {list[0].label} · {headingOf(i)}
                </span>
                <span className="sss-chart-card-tip__bar" style={{ color: list[0].color }}>
                  <span style={{ width: `${Math.max(0, Math.min(100, (Math.abs(list[0].value ?? 0) / peak) * 100))}%` }} />
                </span>
              </>
            ) : (
              <>
                <span className="sss-chart-card-tip__label">{headingOf(i)}</span>
                {list.map((r) => (
                  <span key={r.key} className="sss-chart-tooltip__row">
                    <span className="sss-chart-tooltip__dot" style={{ background: r.color }} />
                    <span className="sss-chart-card-tip__label">{r.label}</span>
                    <span className="sss-chart-tooltip__value">{r.value === null ? "—" : fmtValue(r.value)}</span>
                  </span>
                ))}
              </>
            ))}
        </div>
      );
    } else {
      const beside = topY - m.top < 44;
      const side = across < 0.6 ? "right" : "left";
      const half = isStep ? bands[i].band / 2 : bands[i].width / 2;
      tooltipNode = (
        <div
          className={`sss-chart-tooltip ${beside ? `sss-chart-tooltip--side sss-chart-tooltip--side-${side}` : `sss-chart-tooltip--${lean}`}`}
          role="presentation"
          style={beside ? { left: x + (side === "right" ? half : -half), top: m.top } : { left: x, top: topY }}
        >
          {custom ?? (
            <>
              <span className="sss-chart-tooltip__muted">{headingOf(i)}</span>
              {list.length === 1 ? (
                <span className="sss-chart-tooltip__title">{list[0].value === null ? "—" : fmtValue(list[0].value)}</span>
              ) : (
                list.map((r) => (
                  <span key={r.key} className="sss-chart-tooltip__row">
                    <span className="sss-chart-tooltip__dot" style={{ background: r.color }} />
                    <span className="sss-chart-tooltip__label">{r.label}</span>
                    <span className="sss-chart-tooltip__value">{r.value === null ? "—" : fmtValue(r.value)}</span>
                  </span>
                ))
              )}
            </>
          )}
        </div>
      );
    }
  }

  // ---- pieces --------------------------------------------------------------------
  const spotColor = drawn[0]?.color ?? SERIES_COLORS[0];
  const pillFill = mix(spotColor, surface, dark ? 0.7 : 0.86);
  const spotBar = spot !== null && !isStep ? bars[spot]?.find((b) => b.value !== null) : null;
  const spotFill = spotBar ? colorOf(spotBar) : spotColor;

  // Diagonal stripes ("hatch"): one pattern per fill colour, stripes a lighter shade of it.
  const patternId = (fill) => `bar-hatch-${uid}-${fill.replace("#", "")}`;
  const hatchFills =
    barPattern === "hatch" && !isStep ? [...new Set(bars.flatMap((group, i) => group.filter((b) => b.value !== null).map((b) => fillOf(b, i))))] : [];
  const stripeOf = (fill) => {
    const l = luminance(fill);
    return mix(fill, LIGHT, l > 0.6 ? 0.7 : l < 0.05 ? 0.07 : 0.22);
  };
  const paintOf = (bar, i) => (barPattern === "hatch" ? `url(#${patternId(fillOf(bar, i))})` : fillOf(bar, i));

  const axisLabel = (key, x, text, isActive, spanWidth) => {
    const pill = isActive && activeLabel === "pill";
    const w = Math.max(String(text).length * CHAR + 18, spanWidth ?? 0);
    const y = m.top + plotH + 19;
    return (
      <g key={key}>
        {pill && <rect className="sss-bar__label-pill" x={x - w / 2} y={y - 13} width={w} height={20} rx={10} fill={pillFill} />}
        <text
          className={`sss-bar__axis-text ${isActive && activeLabel !== "none" ? "sss-bar__axis-text--active" : ""}`}
          x={x}
          y={y}
          textAnchor="middle"
          style={isActive && activeLabel === "color" ? { fill: spotFill } : undefined}
        >
          {text}
        </text>
      </g>
    );
  };

  const renderValueLabel = (bar, i, key) => {
    if (bar.value === null) return null;
    const text = fmtValue(stacked ? bars[i].filter((b) => b.value !== null && b.neg === bar.neg).reduce((a, b) => a + b.value, 0) : bar.value);
    const textW = String(text).length * VALUE_CHAR + 8;
    const h = Math.abs(bar.y1 - bar.y0);
    const inside = !stacked && h >= 24 && bar.width >= textW;
    const fill = fillOf(bar, i);
    const y = inside ? (bar.neg ? bar.y1 - 10 : bar.y1 + 14) : bar.neg ? bar.y1 + 13 : bar.y1 - 6;
    return (
      <text
        key={key}
        className={`sss-bar__value ${inside ? "sss-bar__value--inside" : ""}`}
        x={bar.x + bar.width / 2}
        y={y}
        textAnchor="middle"
        style={inside ? { fill: readableTextColor(fill) } : undefined}
      >
        {text}
      </text>
    );
  };

  const radiusFor = (bar) => (bar.cap ? barRadius : 0);

  // ---- render ------------------------------------------------------------------
  const classes = ["sss-bar", animate && "sss-bar--animate", loading && "sss-bar--loading", className].filter(Boolean).join(" ");
  const stepKey = drawnKeys[0];
  const stepSeries = drawn[0];

  return (
    <div className={classes} style={style}>
      <div
        ref={wrapRef}
        className="sss-bar__stage"
        style={{ height }}
        tabIndex={loading ? -1 : 0}
        role="group"
        aria-label={`${ariaLabel}. Use the left and right arrow keys to read each bar${selectable ? ", Enter to select it" : ""}.`}
        aria-busy={loading || undefined}
        onKeyDown={handleKeyDown}
        onBlur={() => activeProp === undefined && moveTo(null)}
      >
        {width > 0 && (
          <svg
            width={width}
            height={height}
            className="sss-bar__svg"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => moveTo(null)}
            onClick={selectable || onBarClick ? (event) => activate(indexAt(event)) : undefined}
            style={{ cursor: (selectable || onBarClick) && hoverIndex !== null ? "pointer" : undefined }}
            aria-hidden="true"
          >
            {hatchFills.length > 0 && (
              <defs>
                {hatchFills.map((fill) => (
                  <pattern key={fill} id={patternId(fill)} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="9" height="9" fill={fill} />
                    <line x1="0" y1="0" x2="0" y2="9" stroke={stripeOf(fill)} strokeWidth="4" />
                  </pattern>
                ))}
              </defs>
            )}
            {isStep && stepSeries && (
              <defs>
                <linearGradient id={`bar-step-${uid}`} x1="0" x2="0" y1={m.top} y2={base} gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor={stepSeries.color} stopOpacity={dark ? 0.42 : 0.32} />
                  <stop offset="100%" stopColor={stepSeries.color} stopOpacity={0.04} />
                </linearGradient>
              </defs>
            )}

            {/* grid + y axis */}
            {yScaleInfo.ticks.map((t) => (
              <g key={t}>
                {grid && <line className="sss-bar__grid" x1={m.left} x2={m.left + plotW} y1={yScale(t)} y2={yScale(t)} />}
                {showYAxis && !loading && hasData && (
                  <text className="sss-bar__axis-text" x={m.left - 10} y={yScale(t)} textAnchor="end" dominantBaseline="middle">
                    {fmtY(t)}
                  </text>
                )}
              </g>
            ))}

            {/* x axis labels: one per group, or every n-th row */}
            {showXAxis && !loading && bands.length > 0 &&
              (runs
                ? runs.map((run) => {
                    const left = bands[run.start].bandStart;
                    const right = bands[run.end].bandStart + bands[run.end].band;
                    const isActive = spotRun === run;
                    return axisLabel(`g${run.start}`, (left + right) / 2, fmtGroup(groupValues[run.start]), isActive, highlight === "group" ? right - left : 0);
                  })
                : bands.map((b, i) => (i % xEvery === 0 || (i === spot && activeLabel === "pill") ? axisLabel(i, b.center, fmtX(xValues[i]), i === spot) : null)))}

            {loading ? (
              <g className="sss-bar__skeleton">
                {bandLayout({ count: 12, start: m.left, width: plotW, padding: 0.35, maxBar: maxBarWidth }).map((b, i) => (
                  <path key={i} d={barPath(b.x, b.width, m.top + plotH, m.top + plotH * (0.25 + 0.55 * Math.abs(Math.sin(i * 1.7 + 1))), barRadius)} />
                ))}
              </g>
            ) : !hasData ? (
              <text className="sss-bar__empty" x={m.left + plotW / 2} y={m.top + plotH / 2} textAnchor="middle" dominantBaseline="middle">
                {emptyText}
              </text>
            ) : (
              <>
                {/* soft band behind a stretch of rows (e.g. the selected period) */}
                {highlightRange && bands.length > 0 && (() => {
                  const a = Math.max(0, highlightRange[0]);
                  const b = Math.min(bands.length - 1, highlightRange[1]);
                  if (a > b) return null;
                  const left = bands[a].bandStart;
                  const right = bands[b].bandStart + bands[b].band;
                  return <rect className="sss-bar__highlight" x={left} y={m.top} width={right - left} height={plotH} rx={8} fill={spotColor} />;
                })()}

                {/* soft column behind the hovered row */}
                {hoverBand && hoverIndex !== null && bands[hoverIndex] && (
                  <rect className="sss-bar__hover-band" x={bands[hoverIndex].bandStart} y={m.top} width={bands[hoverIndex].band} height={plotH} rx={6} />
                )}

                {isStep && stepSeries ? (
                  (() => {
                    const tops = rows.map((row) => (row[stepKey].value === null ? null : yScale(row[stepKey].to)));
                    const { area, line } = stepPaths(bands, tops, base);
                    return (
                      <g className="sss-bar__step" style={{ color: stepSeries.color }}>
                        <path className="sss-bar__step-area" d={area} fill={`url(#bar-step-${uid})`} />
                        {bands.slice(1).map((b, k) => {
                          const i = k + 1;
                          const lower = Math.max(tops[i - 1] ?? base, tops[i] ?? base);
                          return <line key={i} className="sss-bar__step-divider" x1={b.bandStart} x2={b.bandStart} y1={lower} y2={base} />;
                        })}
                        {spot !== null && tops[spot] !== null && (
                          <g className="sss-bar__step-active">
                            <rect x={bands[spot].bandStart} y={tops[spot]} width={bands[spot].band} height={Math.max(0, base - tops[spot])} fill={stepSeries.color} />
                            <line x1={bands[spot].bandStart} x2={bands[spot].bandStart + bands[spot].band} y1={tops[spot]} y2={tops[spot]} stroke={stepSeries.color} />
                          </g>
                        )}
                        <path className="sss-bar__step-line" d={line} stroke={stepSeries.color} />
                        {valueLabels !== "none" &&
                          bands.map((b, i) =>
                            (valueLabels === "all" || i === spot) && tops[i] !== null ? (
                              <text key={i} className="sss-bar__value" x={b.center} y={tops[i] - 7} textAnchor="middle">
                                {fmtValue(rows[i][stepKey].value)}
                              </text>
                            ) : null
                          )}
                      </g>
                    );
                  })()
                ) : (
                  <g className="sss-bar__bars">
                    {bars.map((group, i) =>
                      group.map((bar) =>
                        bar.value === null ? null : (
                          <path
                            key={`${bar.series.key}-${i}`}
                            className={[
                              "sss-bar__bar",
                              bar.neg && "sss-bar__bar--neg",
                              dimmed(i) && "sss-bar__bar--dim",
                              focused && focused !== bar.series.key && "sss-bar__bar--dim",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                            style={{ "--i": i }}
                            d={barPath(bar.x, bar.width, bar.y0, bar.y1, radiusFor(bar))}
                            fill={paintOf(bar, i)}
                          />
                        )
                      )
                    )}
                    {valueLabels !== "none" &&
                      bars.map((group, i) =>
                        valueLabels === "all" || i === spot
                          ? group.filter((bar) => (stacked ? bar.cap : true)).map((bar) => renderValueLabel(bar, i, `v-${bar.series.key}-${i}`))
                          : null
                      )}
                  </g>
                )}

                {/* dashed line across the chart at the spotlighted value */}
                {activeLine && spot !== null && (isStep || spotBar) && (
                  <line
                    className="sss-bar__active-line"
                    x1={m.left}
                    x2={m.left + plotW}
                    y1={topAt(spot)}
                    y2={topAt(spot)}
                    style={{ stroke: spotFill }}
                  />
                )}

                {/* zero line when bars go both ways */}
                {yScaleInfo.min < 0 && yScaleInfo.max > 0 && <line className="sss-bar__zero" x1={m.left} x2={m.left + plotW} y1={base} y2={base} />}

                {/* reference lines (average, target…) */}
                {refs.map((ref) => {
                  const y = yScale(ref.y);
                  if (ref.variant === "pill") {
                    const text = ref.label ?? fmtValue(ref.y);
                    const w = String(text).length * 6 + 16;
                    const x = Math.max(2, m.left - (showYAxis ? w + 4 : 0));
                    return (
                      <g key={`${ref.y}-${text}`} className="sss-bar__reference sss-bar__reference--pill">
                        <line x1={x + w} x2={m.left + plotW} y1={y} y2={y} style={ref.color ? { stroke: ref.color } : undefined} />
                        <rect x={x} y={y - 9.5} width={w} height={19} rx={9.5} style={ref.color ? { fill: ref.color } : undefined} />
                        <text x={x + w / 2} y={y} textAnchor="middle" dominantBaseline="central" style={ref.color ? { fill: readableTextColor(ref.color) } : undefined}>
                          {text}
                        </text>
                      </g>
                    );
                  }
                  return (
                    <g key={`${ref.y}-${ref.label}`} className="sss-bar__reference">
                      <line x1={m.left} x2={m.left + plotW} y1={y} y2={y} style={ref.color ? { stroke: ref.color } : undefined} />
                      {ref.label && (
                        <text x={m.left + plotW - 4} y={y - 6} textAnchor="end" style={ref.color ? { fill: ref.color } : undefined}>
                          {ref.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </>
            )}
          </svg>
        )}
        {tooltipNode}
        <span className="visually-hidden" aria-live="polite">
          {hoverIndex !== null && !loading && hasData ? describe(hoverIndex) : ""}
        </span>
      </div>

      {showLegend && !loading && (
        <ChartLegend items={series} hidden={hidden ?? []} onToggle={toggleSeries} onFocusItem={setFocusSeries} swatch="square" />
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
                {drawn.map((s) => (
                  <th key={s.key} scope="col">{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i}>
                  <th scope="row">{headingOf(i)}</th>
                  {drawn.map((s) => (
                    <td key={s.key}>{isValue(row[s.key]) ? fmtValue(Number(row[s.key])) : "—"}</td>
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
