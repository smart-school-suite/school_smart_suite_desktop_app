import { useEffect, useId, useMemo, useState } from "react";
import { useControllableState } from "../../../hooks/common/useControllableState";
import { useDarkMode } from "../../../hooks/common/useDarkMode";
import { useElementSize } from "../../../hooks/common/useElementSize";
import { usePrefersReducedMotion } from "../../../hooks/common/usePrefersReducedMotion";
import { clamp, ringSectorPath } from "../core/geometry";
import { formatChartNumber, valueFormatter } from "../core/format";
import { DONUT_COLORS, resolvePalette } from "../core/palettes";
import { buildSlices, formatShare, layoutLabels, sliceOuterRadius } from "./donutModel";
import { tr } from "../../../i18n/T";

const MARGIN = 6; // room around the ring for the hovered slice to grow into
const GROW = 5;
const LABEL_GAP = 16;
const LABEL_HEIGHT = 38;
const MIN_RING = 132;

const easeOutCubic = (t) => 1 - (1 - t) ** 3;

/** Sweeps 0 → 1 once on mount (instantly with reduced motion or animate={false}). */
function useSweep(animate, duration) {
  const reduced = usePrefersReducedMotion();
  const run = animate && !reduced;
  const [progress, setProgress] = useState(run ? 0 : 1);
  useEffect(() => {
    if (!run) {
      setProgress(1);
      return undefined;
    }
    let frame;
    const started = performance.now();
    const tick = (now) => {
      const t = clamp((now - started) / duration, 0, 1);
      setProgress(easeOutCubic(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // Only on mount: later data changes update in place.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return progress;
}

/**
 * Donut of rounded slices with gaps. Bigger slices stand out further from
 * the ring, labels (share + name) sit around it, and the centre shows the
 * total, or the hovered / selected slice.
 *
 *   <DonutChart
 *     data={[{ label: "Campaign", value: 1520 }, { label: "Social media", value: 950 }, …]}
 *     centerLabel="User engagement"
 *     formatValue={(v) => formatCompact(v)}
 *   />
 *
 * Fills its parent's width; `height` sets the ring's box. Labels go beside
 * the ring when there is room and in a legend below it when there isn't
 * (`labels="auto"`), or force "outside" / "legend" / "none".
 * Full prop reference: src/components/Charts/README.md.
 */
export default function DonutChart({
  data = [],
  nameKey = "label",
  valueKey = "value",
  keyKey = "key",
  colors = DONUT_COLORS,
  sort = false,
  startAngle = 0,

  height = 240,
  thickness = 0.3,
  varyThickness = true,
  minThickness = 0.62,
  gap = 4,
  cornerRadius = 6,

  labels = "auto",
  labelWidth = 112,

  centerLabel = "Total",
  centerValue,
  centerContent,
  showActiveInCenter = true,

  formatValue: formatValueProp,
  currency,
  locale,

  activeKey: activeProp,
  onActiveKeyChange,
  selectedKey: selectedProp,
  defaultSelectedKey = null,
  onSelectedKeyChange,
  selectable = true,
  onSliceClick,

  loading = false,
  emptyMessage = "No data yet",
  animate = true,
  animationDuration = 700,
  ariaLabel = "Breakdown",
  className = "",
}) {
  const dark = useDarkMode();
  const gradientId = useId();
  const [box, { width }] = useElementSize();
  const progress = useSweep(animate, animationDuration);
  const [active, setActive] = useControllableState({ value: activeProp, defaultValue: null, onChange: onActiveKeyChange });
  const [selected, setSelected] = useControllableState({ value: selectedProp, defaultValue: defaultSelectedKey, onChange: onSelectedKeyChange });

  const format = useMemo(
    () => (formatValueProp || currency ? valueFormatter({ formatValue: formatValueProp, currency, locale }) : (v) => formatChartNumber(v, 1)),
    [formatValueProp, currency, locale]
  );
  const palette = useMemo(() => {
    const resolved = resolvePalette(colors, { dark });
    return Array.isArray(resolved) && resolved.length ? resolved : DONUT_COLORS;
  }, [colors, dark]);
  const { slices, total } = useMemo(
    () => buildSlices(data, { nameKey, valueKey, keyKey, colors: palette, startAngle, sort }),
    [data, nameKey, valueKey, keyKey, palette, startAngle, sort]
  );

  // Layout: the ring takes what the labels leave.
  const roomForLabels = width >= MIN_RING + 2 * (labelWidth + LABEL_GAP);
  const mode = labels === "auto" ? (roomForLabels ? "outside" : "legend") : labels;
  const sideRoom = mode === "outside" ? labelWidth + LABEL_GAP : MARGIN;
  const diameter = Math.max(0, Math.min(height - 2 * MARGIN, width - 2 * sideRoom));
  const outerRadius = diameter / 2;
  const innerRadius = outerRadius * (1 - clamp(thickness, 0.08, 0.9));
  const cx = width / 2;
  const cy = height / 2;
  const geometry = { innerRadius, outerRadius, vary: varyThickness, minThickness: clamp(minThickness, 0.2, 1) };
  // Placeholder ring (loading / empty): as thick as the thinnest slice would be.
  const trackOuter = varyThickness ? innerRadius + (outerRadius - innerRadius) * geometry.minThickness : outerRadius;

  const interactive = selectable || Boolean(onSliceClick);
  const focusKey = active ?? selected;
  const focus = slices.find((slice) => slice.key === focusKey) ?? null;
  const isEmpty = !loading && total === 0;

  const handleSelect = (slice) => {
    if (selectable) setSelected((current) => (current === slice.key ? null : slice.key));
    onSliceClick?.(slice.row, slice);
  };

  const summary = slices.map((slice) => `${slice.label} ${format(slice.value)} (${formatShare(slice.share)})`).join(", ");
  const labelPositions = mode === "outside" && width > 0 ? layoutLabels(slices, { cx, cy, radius: outerRadius, gap: LABEL_GAP, height, labelHeight: LABEL_HEIGHT }) : [];

  const center = (() => {
    if (loading) {
      return (
        <>
          <span className="sss-donut__skeleton" style={{ width: innerRadius * 0.9, height: Math.max(12, innerRadius * 0.22) }} />
          <span className="sss-donut__skeleton" style={{ width: innerRadius * 0.6, height: 8 }} />
        </>
      );
    }
    if (isEmpty) return <span className="sss-donut__center-label">{emptyMessage}</span>;
    if (centerContent) return typeof centerContent === "function" ? centerContent({ slice: focus, total, format }) : centerContent;
    const showSlice = showActiveInCenter && focus;
    return (
      <>
        <span className="sss-donut__center-value" style={{ fontSize: clamp(innerRadius * 0.3, 14, 28) }}>
          {showSlice ? format(focus.value) : centerValue ?? format(total)}
        </span>
        <span className="sss-donut__center-label" title={showSlice ? focus.label : centerLabel}>
          {showSlice ? focus.label : centerLabel}
        </span>
        {showSlice && (
          <span className="sss-donut__center-share" style={{ color: focus.color }}>
            {formatShare(focus.share)}
          </span>
        )}
      </>
    );
  })();

  const labelButton = (slice, extraClass = "", style) => {
    const dim = focus && focus.key !== slice.key;
    return (
      <button
        key={slice.key}
        type="button"
        className={`sss-donut__label ${extraClass} ${dim ? "sss-donut__label--dim" : ""} ${!interactive ? "sss-donut__label--static" : ""}`}
        style={style}
        aria-label={`${slice.label}: ${format(slice.value)}, ${formatShare(slice.share)}`}
        aria-pressed={selectable ? selected === slice.key : undefined}
        onPointerEnter={() => setActive(slice.key)}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive(slice.key)}
        onBlur={() => setActive(null)}
        onClick={interactive ? () => handleSelect(slice) : undefined}
      >
        <span className="sss-donut__label-share">
          <span className="sss-donut__dot" style={{ background: slice.color }} aria-hidden="true" />
          {formatShare(slice.share)}
        </span>
        <span className="sss-donut__label-name" title={slice.label}>
          {slice.label}
        </span>
      </button>
    );
  };

  return (
    <div className={`sss-donut ${dark ? "sss-donut--dark" : ""} ${className}`}>
      <div ref={box} className="sss-donut__stage" style={{ height }}>
        {width > 0 && diameter > 0 && (
          <>
            <svg
              className="sss-donut__svg"
              width={width}
              height={height}
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label={loading ? `${ariaLabel}: loading` : isEmpty ? `${ariaLabel}: ${emptyMessage}` : `${ariaLabel}: ${summary}`}
              onPointerLeave={() => setActive(null)}
            >
              <defs>
                <radialGradient id={gradientId}>
                  <stop offset="0%" stopColor={palette[0]} stopOpacity={dark ? 0.04 : 0.02} />
                  <stop offset="100%" stopColor={palette[0]} stopOpacity={dark ? 0.16 : 0.1} />
                </radialGradient>
              </defs>
              <circle cx={cx} cy={cy} r={Math.max(0, innerRadius - gap * 1.5)} fill={`url(#${gradientId})`} />

              {(loading || isEmpty) && (
                <circle
                  className={`sss-donut__track ${loading ? "sss-donut__track--loading" : ""}`}
                  cx={cx}
                  cy={cy}
                  r={(innerRadius + trackOuter) / 2}
                  strokeWidth={trackOuter - innerRadius}
                  fill="none"
                />
              )}

              {!loading &&
                slices.map((slice) => {
                  const isFocus = focus?.key === slice.key;
                  const outer = sliceOuterRadius(slice, geometry) + (isFocus ? Math.min(GROW, MARGIN) : 0);
                  const start = startAngle + (slice.start - startAngle) * progress;
                  const end = startAngle + (slice.end - startAngle) * progress;
                  const common = {
                    className: `sss-donut__slice ${focus && !isFocus ? "sss-donut__slice--dim" : ""} ${interactive ? "sss-donut__slice--interactive" : ""}`,
                    onPointerEnter: () => setActive(slice.key),
                    onClick: interactive ? () => handleSelect(slice) : undefined,
                  };
                  // One slice is a full ring: an arc path can't close on itself.
                  if (slices.length === 1) {
                    return (
                      <circle
                        key={slice.key}
                        {...common}
                        cx={cx}
                        cy={cy}
                        r={(innerRadius + outer) / 2}
                        fill="none"
                        stroke={slice.color}
                        strokeWidth={outer - innerRadius}
                        strokeDasharray={`${2 * Math.PI * ((innerRadius + outer) / 2) * progress} 99999`}
                        transform={`rotate(${startAngle - 90} ${cx} ${cy})`}
                      />
                    );
                  }
                  const d = ringSectorPath({ cx, cy, innerRadius, outerRadius: outer, start, end, gap, corner: cornerRadius });
                  return d ? <path key={slice.key} {...common} d={d} fill={slice.color} /> : null;
                })}
            </svg>

            <div
              className="sss-donut__center"
              style={{ left: cx, top: cy, maxWidth: Math.max(48, innerRadius * 1.55) }}
              aria-live="polite"
              aria-atomic="true"
            >
              {center}
            </div>

            {!loading &&
              labelPositions.map((position) => {
                const slice = slices.find((s) => s.key === position.key);
                return labelButton(slice, `sss-donut__label--${position.side}`, {
                  top: position.y,
                  width: labelWidth,
                  ...(position.side === "right" ? { left: position.x } : { right: width - position.x }),
                });
              })}
          </>
        )}
      </div>

      {mode === "legend" && !loading && slices.length > 0 && (
        <div className="sss-donut__legend" role="group" aria-label={tr("{{ariaLabel}} legend", { ariaLabel })}>
          {slices.map((slice) => labelButton(slice, "sss-donut__label--legend"))}
        </div>
      )}
    </div>
  );
}
