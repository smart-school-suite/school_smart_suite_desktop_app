import { useCallback, useId, useMemo, useRef, useState } from "react";
import { useAnimatedNumber } from "../../../hooks/common/useAnimatedNumber";
import { useControllableState } from "../../../hooks/common/useControllableState";
import { useElementSize } from "../../../hooks/common/useElementSize";
import { colorAt } from "../core/color";
import { formatChartNumber, snapToStep, stepDecimals } from "../core/format";
import { cartesianToAngle, clamp, pieSlicePath, polarToCartesian, ringSectorPath } from "../core/geometry";
import { resolvePalette } from "../core/palettes";
import {
  OUTER_RADIUS,
  angleToRatio,
  bandAt,
  buildSegments,
  colorForValue,
  gaugeViewBox,
  ratioToAngle,
  ratioToValue,
  valueToRatio,
} from "./gaugeModel";

const CONTINUOUS_SLICES = 120;
const HOVER_LIFT = 3;

/**
 * Radial gauge: one value on a scale from `min` to `max`, drawn as a
 * segmented ring (the default) or a smooth arc.
 *
 * Read only (dashboards):
 *   <GaugeChart value={145} max={200} label="New students" />
 *
 * Controlled input (drag the arc, click it, or use the arrow keys):
 *   <GaugeChart value={target} onChange={setTarget} min={0} max={100} valueSuffix="%" />
 *
 * Look:      variant, segments, segmentGap, segmentRadius, thickness, startAngle, endAngle
 * Colour:    colors (palette name or hex stops), colorMode, bands, trackColor, trackOpacity
 * Centre:    label, valuePrefix, valueSuffix, formatValue, showValue, valueScale, labelScale, centerContent
 * Extras:    target, showRangeLabels, showIndicator, tooltip, onSegmentClick
 * Behaviour: value / defaultValue / onChange / onChangeEnd, step, readOnly, disabled, loading, animate
 *
 * Full prop reference: src/components/Charts/README.md.
 */
export default function GaugeChart({
  value: valueProp,
  defaultValue,
  onChange,
  onChangeEnd,
  min = 0,
  max = 100,
  step = 1,
  readOnly = false,
  disabled = false,
  loading = false,

  variant = "segmented",
  segments = 30,
  segmentGap = 0.35,
  segmentRadius = 1,
  segmentShape = "wedge",
  thickness = 0.3,
  startAngle = -90,
  endAngle = 90,

  colors = "mint",
  colorMode = "gradient",
  bands,
  trackColor,
  trackOpacity = 0.2,

  label,
  valuePrefix,
  valueSuffix,
  formatValue,
  showValue = true,
  face = false,
  valueScale = 1,
  labelScale = 1,
  centerContent,

  target,
  targetLabel = "Target",
  showRangeLabels = false,
  showIndicator,
  indicatorSize,
  tooltip = true,
  onSegmentClick,

  animate = true,
  animationDuration = 1000,

  maxWidth,
  className = "",
  style,
  ariaLabel,
  getAriaValueText,
}) {
  const uid = useId().replace(/:/g, "");
  const [value, setValue] = useControllableState({ value: valueProp, defaultValue: defaultValue ?? min, onChange });
  // Passing onChange makes the gauge an input (a slider); without it the gauge only displays.
  const editable = typeof onChange === "function" && !readOnly && !disabled && !loading;

  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState(null);
  const [userChanged, setUserChanged] = useState(false);
  const svgRef = useRef(null);
  const [stageRef, { width: stageWidth }] = useElementSize();

  // ---- geometry -----------------------------------------------------------
  const start = Math.min(startAngle, endAngle);
  const end = Math.max(startAngle, endAngle);
  const sweep = end - start;
  const R = OUTER_RADIUS;
  const r = R * (1 - clamp(thickness, 0.05, 0.9));
  const band = R - r;
  const viewBox = useMemo(
    () => gaugeViewBox({ startAngle: start, endAngle: end, innerRadius: r, pad: 9, bottomExtra: showRangeLabels ? 16 : 0 }),
    [start, end, r, showRangeLabels]
  );
  const stops = useMemo(() => resolvePalette(colors), [colors]);
  const decimals = stepDecimals(step);

  // ---- value & animation ---------------------------------------------------
  const rawValue = Number.isFinite(Number(value)) ? Number(value) : min;
  const safeValue = clamp(rawValue, min, max);
  // The number shows the real value (savings can pass their goal); the ring stops at max.
  const shown = useAnimatedNumber(editable ? safeValue : rawValue, {
    enabled: animate && !dragging && !loading,
    duration: userChanged ? 220 : animationDuration,
    from: Math.min(min, rawValue),
  });
  const shownRatio = valueToRatio(shown, min, max);
  const valueRatio = valueToRatio(safeValue, min, max);
  const format = useCallback(
    (v) => (formatValue ? formatValue(v) : formatChartNumber(snapToStep(v, step, 0), decimals)),
    [formatValue, step, decimals]
  );
  const valueColor = colorForValue({ value: shown, min, max, bands, stops });

  const segmentList = useMemo(
    () =>
      buildSegments({
        count: variant === "continuous" ? 1 : segments,
        startAngle: start,
        endAngle: end,
        min,
        max,
        bands,
        stops,
      }),
    [variant, segments, start, end, min, max, bands, stops]
  );

  // ---- pointer → value -----------------------------------------------------
  const pointerToSvg = (event) => {
    const rect = svgRef.current.getBoundingClientRect();
    return {
      x: viewBox.x + ((event.clientX - rect.left) / rect.width) * viewBox.width,
      y: viewBox.y + ((event.clientY - rect.top) / rect.height) * viewBox.height,
    };
  };
  const pointerToValue = (event) => {
    const { x, y } = pointerToSvg(event);
    const ratio = angleToRatio(cartesianToAngle(0, 0, x, y), start, end);
    return clamp(snapToStep(ratioToValue(ratio, min, max), step, min), min, max);
  };
  const isOnRing = (event, slack = 1) => {
    const { x, y } = pointerToSvg(event);
    const dist = Math.hypot(x, y);
    const reach = Math.max(band * 0.6, 12) * slack;
    return dist >= r - reach && dist <= R + reach;
  };

  const commit = (next) => {
    setUserChanged(true);
    setValue(next);
  };

  const handlePointerDown = (event) => {
    if (!editable || event.button !== 0 || !isOnRing(event, 1.6)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.currentTarget.focus?.({ preventScroll: true });
    setDragging(true);
    commit(pointerToValue(event));
  };
  const handlePointerMove = (event) => {
    if (dragging) {
      commit(pointerToValue(event));
      return;
    }
    const onRing = isOnRing(event);
    if (variant === "continuous" && tooltip && !loading && onRing) {
      const v = pointerToValue(event);
      setHover({ kind: "point", from: v, to: v, angle: ratioToAngle(valueToRatio(v, min, max), start, end) });
    } else if (hover && hover.kind !== "target" && !onRing) {
      // Segments keep their hover across the thin gutters, and drop it once the pointer leaves the ring.
      setHover(null);
    }
  };
  const endDrag = () => {
    if (!dragging) return;
    setDragging(false);
    onChangeEnd?.(value);
  };

  const handleKeyDown = (event) => {
    if (!editable) return;
    const big = Math.max(step, snapToStep((max - min) / 10, step, 0));
    const moves = {
      ArrowRight: safeValue + step,
      ArrowUp: safeValue + step,
      ArrowLeft: safeValue - step,
      ArrowDown: safeValue - step,
      PageUp: safeValue + big,
      PageDown: safeValue - big,
      Home: min,
      End: max,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = clamp(snapToStep(moves[event.key], step, min), min, max);
    commit(next);
    onChangeEnd?.(next);
  };

  // ---- sizes in CSS pixels (text scales with the chart) -------------------
  const unit = stageWidth ? stageWidth / viewBox.width : 1.6;
  const innerPx = r * unit;
  // The value shrinks to fit inside the ring: long values ("18,450,000") get a smaller font.
  // Sized for the widest value the gauge can show (min, max or the current one), so the
  // number keeps one size while it counts up and between gauges on the same scale.
  const widest = Math.max(...[min, max, rawValue].map((v) => String(format(v)).length));
  const valueChars = (valuePrefix ? String(valuePrefix).length : 0) + widest + (valueSuffix ? String(valueSuffix).length * 0.5 : 0);
  const fitWidth = innerPx * (sweep > 200 ? 1.45 : 1.3);
  const valueFont = clamp(Math.min(innerPx * (sweep > 200 ? 0.5 : 0.52) * valueScale, fitWidth / (valueChars * 0.62)), 14, 72);
  const labelFont = clamp(innerPx * 0.16 * labelScale, 10.5, 15);
  const pct = (x, y) => ({ left: `${((x - viewBox.x) / viewBox.width) * 100}%`, top: `${((y - viewBox.y) / viewBox.height) * 100}%` });
  const centerAnchoredBottom = sweep <= 200;

  // ---- drawing helpers ------------------------------------------------------
  const pitchAtInner = ((sweep / segmentList.length) * Math.PI * r) / 180;
  const gap = variant === "continuous" ? 0 : clamp(segmentGap, 0, 0.9) * pitchAtInner;
  const corner = clamp(segmentRadius, 0, 1) * band;
  // "bar": ticks of one width (the inner pitch minus the gap) instead of wedges that widen outwards.
  const barWidth = variant !== "continuous" && segmentShape === "bar" ? pitchAtInner - gap : undefined;
  const sector = (a0, a1, opts = {}) =>
    ringSectorPath({ cx: 0, cy: 0, innerRadius: opts.inner ?? r, outerRadius: opts.outer ?? R, start: a0, end: a1, gap: opts.gap ?? gap, corner: opts.corner ?? corner, width: opts.width ?? barWidth });

  const filledColor = (segment) =>
    colorMode === "value" ? valueColor : segment.color;
  // trackColor="neutral" is a theme-aware grey (styled in CSS); any other value is used as is.
  const neutralTrack = trackColor === "neutral";
  const restColor = (segment) => (neutralTrack ? undefined : trackColor ?? segment.color);
  const restOpacity = trackColor ? 1 : trackOpacity;

  const lift = (angle) => {
    const p = polarToCartesian(0, 0, HOVER_LIFT, angle);
    return `translate(${p.x}px, ${p.y}px)`;
  };

  const clickable = Boolean(onSegmentClick) && !editable && !loading;
  const indicatorOn = (showIndicator ?? editable) && !loading;
  const valueAngle = ratioToAngle(shownRatio, start, end);

  // ---- tooltip --------------------------------------------------------------
  let tooltipNode = null;
  if (tooltip && hover && !dragging && !loading) {
    const isTarget = hover.kind === "target";
    const reached = isTarget ? safeValue >= target : safeValue >= hover.to - 1e-9;
    const hoverBand = isTarget ? undefined : bandAt(bands, (hover.from + hover.to) / 2);
    const info = {
      kind: hover.kind,
      from: hover.from,
      to: hover.to,
      value: safeValue,
      reached,
      band: hoverBand,
      color: isTarget ? undefined : colorForValue({ value: (hover.from + hover.to) / 2, min, max, bands, stops }),
      format,
    };
    const content =
      typeof tooltip === "function" ? (
        tooltip(info)
      ) : isTarget ? (
        <>
          <span className="sss-gauge__tooltip-title">{targetLabel}</span>
          <span>{format(target)}{valueSuffix ?? ""}</span>
          <span className="sss-gauge__tooltip-muted">
            {reached ? "Reached" : `${format(target - safeValue)}${valueSuffix ?? ""} to go`}
          </span>
        </>
      ) : (
        <>
          <span className="sss-gauge__tooltip-title">
            <span className="sss-gauge__tooltip-dot" style={{ background: info.color }} />
            {hoverBand?.label ??
              (hover.from === hover.to
                ? `${valuePrefix ?? ""}${format(hover.from)}${valueSuffix ?? ""}`
                : `${valuePrefix ?? ""}${format(hover.from)} – ${format(hover.to)}${valueSuffix ?? ""}`)}
          </span>
          {hoverBand && (
            <span>{format(hover.from)} – {format(hover.to)}{valueSuffix ?? ""}</span>
          )}
          <span className="sss-gauge__tooltip-muted">
            {reached ? "Reached" : `${format(hover.to - safeValue)}${valueSuffix ?? ""} to go`}
          </span>
        </>
      );
    const at = polarToCartesian(0, 0, R + 4, hover.angle);
    // Near the ends of the arc the tooltip leans inwards so it stays inside the card.
    const across = (at.x - viewBox.x) / viewBox.width;
    const lean = across < 0.28 ? "start" : across > 0.72 ? "end" : "center";
    tooltipNode = (
      <div className={`sss-gauge__tooltip sss-gauge__tooltip--${lean}`} role="tooltip" style={pct(at.x, at.y)}>
        {content}
      </div>
    );
  }

  // ---- centre -----------------------------------------------------------------
  const centerInfo = { value: shown, ratio: shownRatio, color: valueColor, format };
  const center =
    typeof centerContent === "function"
      ? centerContent(centerInfo)
      : centerContent ?? (
          <>
            {showValue &&
              (loading ? (
                <span className="sss-gauge__skeleton" style={{ width: valueFont * 1.5, height: valueFont * 0.72 }} />
              ) : (
                <span className="sss-gauge__value" style={{ fontSize: valueFont }}>
                  {valuePrefix && <span className="sss-gauge__affix">{valuePrefix}</span>}
                  {format(shown)}
                  {valueSuffix && <span className="sss-gauge__affix">{valueSuffix}</span>}
                </span>
              ))}
            {label &&
              (loading ? (
                <span className="sss-gauge__skeleton mt-1" style={{ width: labelFont * 7, height: labelFont * 0.9 }} />
              ) : (
                <span className="sss-gauge__label" style={{ fontSize: labelFont }}>
                  {label}
                </span>
              ))}
          </>
        );

  // ---- accessibility ------------------------------------------------------
  const valueText = getAriaValueText
    ? getAriaValueText(rawValue)
    : `${valuePrefix ?? ""}${format(safeValue)}${valueSuffix ?? ""}${bandAt(bands, safeValue)?.label ? `, ${bandAt(bands, safeValue).label}` : ""}`;
  const a11y = loading
    ? { role: "img", "aria-label": `${ariaLabel ?? label ?? "Gauge"}: loading`, "aria-busy": true }
    : {
        role: editable ? "slider" : "meter",
        tabIndex: editable ? 0 : undefined,
        "aria-label": ariaLabel ?? (typeof label === "string" ? label : "Gauge"),
        "aria-valuemin": min,
        "aria-valuemax": max,
        "aria-valuenow": safeValue,
        "aria-valuetext": valueText,
        "aria-disabled": disabled || undefined,
      };

  const rootClass = [
    "sss-gauge",
    editable && "sss-gauge--editable",
    dragging && "sss-gauge--dragging",
    disabled && "sss-gauge--disabled",
    loading && "sss-gauge--loading",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // ---- render -----------------------------------------------------------------
  return (
    <div
      className={rootClass}
      style={{ maxWidth, ...style }}
      {...a11y}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={() => !dragging && setHover(null)}
    >
      <div ref={stageRef} className="sss-gauge__stage" style={{ aspectRatio: `${viewBox.width} / ${viewBox.height}` }}>
        <svg
          ref={svgRef}
          className="sss-gauge__svg"
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
          aria-hidden="true"
          focusable="false"
        >
          {face && (
            <DialFace
              uid={uid}
              color={loading ? "#a3a3a3" : typeof face === "string" ? face : colorMode === "value" ? valueColor : colorAt(stops, 0)}
              radius={r - Math.max(5, band * 0.35)}
              start={start}
              end={end}
            />
          )}

          {variant === "continuous" ? (
            <ContinuousArc
              uid={uid}
              start={start}
              end={end}
              valueAngle={valueAngle}
              showFill={!loading && shownRatio > 0}
              sector={sector}
              corner={corner}
              r={r}
              R={R}
              loading={loading}
              stops={stops}
              colorMode={colorMode}
              bands={bands}
              min={min}
              max={max}
              valueColor={valueColor}
              trackColor={trackColor}
              trackOpacity={restOpacity}
            />
          ) : (
            <g>
              {segmentList.map((segment) => {
                const filled = !loading && shownRatio >= segment.midRatio - 1e-9 && shownRatio > 0;
                const hovered = hover?.kind === "segment" && hover.index === segment.index;
                return (
                  <path
                    key={segment.index}
                    d={sector(segment.start, segment.end)}
                    className={`sss-gauge__segment ${loading ? "sss-gauge__segment--loading" : ""} ${clickable ? "sss-gauge__segment--clickable" : ""} ${!loading && !filled && neutralTrack ? "sss-gauge__track--neutral" : ""}`}
                    fill={loading ? "currentColor" : filled ? filledColor(segment) : restColor(segment)}
                    fillOpacity={loading ? undefined : filled ? 1 : hovered && !trackColor ? Math.min(1, restOpacity + 0.3) : restOpacity}
                    style={{
                      transform: hovered ? lift(segment.mid) : undefined,
                      animationDelay: loading ? `${segment.index * (1200 / segmentList.length)}ms` : undefined,
                    }}
                    onPointerEnter={
                      tooltip || clickable
                        ? () => setHover({ kind: "segment", index: segment.index, from: segment.from, to: segment.to, angle: segment.mid })
                        : undefined
                    }
                    onClick={clickable ? () => onSegmentClick(segment) : undefined}
                  />
                );
              })}
            </g>
          )}

          {Number.isFinite(target) && !loading && (
            <TargetMarker
              angle={ratioToAngle(valueToRatio(target, min, max), start, end)}
              r={r}
              R={R}
              onEnter={() =>
                setHover({ kind: "target", from: target, to: target, angle: ratioToAngle(valueToRatio(target, min, max), start, end) })
              }
              onLeave={() => setHover((h) => (h?.kind === "target" ? null : h))}
            />
          )}

          {indicatorOn && (
            <Indicator
              point={polarToCartesian(0, 0, (R + r) / 2, valueAngle)}
              radius={indicatorSize ?? Math.max(band * 0.42, Math.min(band * 0.95, 8))}
              color={valueColor}
            />
          )}
        </svg>

        <div
          className={`sss-gauge__center ${centerAnchoredBottom ? "sss-gauge__center--bottom" : ""}`}
          style={{ ...pct(0, 0), maxWidth: Math.max(innerPx * 1.9, 64) }}
        >
          {center}
        </div>

        {showRangeLabels && !loading && (
          <>
            {[
              { v: min, a: start },
              { v: max, a: end },
            ].map(({ v, a }) => {
              const p = polarToCartesian(0, 0, (R + r) / 2, a);
              return (
                <span key={a} className="sss-gauge__range-label" style={{ ...pct(p.x, p.y + (sweep <= 180 ? 3 : band / 2 + 3)), fontSize: clamp(labelFont * 0.9, 10, 13) }}>
                  {format(v)}
                </span>
              );
            })}
          </>
        )}

        {tooltipNode}
      </div>
    </div>
  );
}

function ContinuousArc({ uid, start, end, valueAngle, showFill, sector, corner, r, R, loading, stops, colorMode, bands, min, max, valueColor, trackColor, trackOpacity }) {
  const slicesId = `gauge-slices-${uid}`;
  const trackClip = `gauge-track-${uid}`;
  const fillClip = `gauge-fill-${uid}`;
  const sweep = end - start;
  const step = sweep / CONTINUOUS_SLICES;

  const sliceColor = (t) => {
    if (colorMode === "value") return valueColor;
    if (bands?.length) return colorForValue({ value: ratioToValue(t, min, max), min, max, bands, stops });
    return colorAt(stops, t);
  };

  return (
    <>
      <defs>
        <clipPath id={trackClip}>
          <path d={sector(start, end)} />
        </clipPath>
        <clipPath id={fillClip}>
          <path d={sector(start, Math.max(valueAngle, start + 0.01), { corner })} />
        </clipPath>
        <g id={slicesId}>
          {Array.from({ length: CONTINUOUS_SLICES }, (_, i) => (
            <path
              key={i}
              d={ringSectorPath({ cx: 0, cy: 0, innerRadius: r - 2, outerRadius: R + 2, start: start + i * step, end: Math.min(end, start + (i + 1) * step + 0.6), corner: 0 })}
              fill={sliceColor((i + 0.5) / CONTINUOUS_SLICES)}
            />
          ))}
        </g>
      </defs>

      {loading ? (
        <path d={sector(start, end)} fill="currentColor" className="sss-gauge__segment--loading" />
      ) : trackColor === "neutral" ? (
        <path d={sector(start, end)} className="sss-gauge__track--neutral" />
      ) : trackColor ? (
        <path d={sector(start, end)} fill={trackColor} />
      ) : (
        <use href={`#${slicesId}`} clipPath={`url(#${trackClip})`} opacity={trackOpacity} />
      )}
      {showFill && <use href={`#${slicesId}`} clipPath={`url(#${fillClip})`} />}
    </>
  );
}

function TargetMarker({ angle, r, R, onEnter, onLeave }) {
  const inner = polarToCartesian(0, 0, r - 4, angle);
  const outer = polarToCartesian(0, 0, R + 5, angle);
  return (
    <g className="sss-gauge__target" onPointerEnter={onEnter} onPointerLeave={onLeave}>
      {/* wide invisible line: an easier hover target than the 2-unit tick */}
      <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} stroke="transparent" strokeWidth={12} />
      <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} className="sss-gauge__target-halo" strokeWidth={5} strokeLinecap="round" />
      <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} className="sss-gauge__target-line" strokeWidth={2.25} strokeLinecap="round" />
    </g>
  );
}

function Indicator({ point, radius, color }) {
  return (
    <g className="sss-gauge__indicator" pointerEvents="none">
      <circle cx={point.x} cy={point.y} r={radius + 7} className="sss-gauge__indicator-halo" fill={color} />
      <circle cx={point.x} cy={point.y + 1} r={radius + 1.5} fill="rgba(0,0,0,0.12)" />
      <circle cx={point.x} cy={point.y} r={radius} fill="#fff" stroke={color} strokeWidth={Math.max(2, radius * 0.42)} />
    </g>
  );
}

/** Soft tinted disc behind the centre text, brightening towards the ring. */
function DialFace({ uid, color, radius, start, end }) {
  const id = `gauge-face-${uid}`;
  return (
    <>
      <defs>
        <radialGradient id={id} cx="0" cy="0" r={radius} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={color} stopOpacity={0.02} />
          <stop offset="70%" stopColor={color} stopOpacity={0.06} />
          <stop offset="100%" stopColor={color} stopOpacity={0.13} />
        </radialGradient>
      </defs>
      <path d={pieSlicePath({ cx: 0, cy: 0, radius, start, end })} fill={`url(#${id})`} className="sss-gauge__face" />
    </>
  );
}
