/**
 * Thin progress bar with an optional marker, e.g. a collection rate with
 * last period's rate as a tick.
 *
 *   <MicroProgress value={58.6} marker={56.1} color="#0ea7e9"
 *     label="Tuition collected" markerLabel="Same period last year: 56.1%" />
 *
 * value / marker are percentages (0–100). The marker's label shows on hover
 * (title) and is read by screen readers.
 */
export default function MicroProgress({ value = 0, marker, color = "#0ea7e9", height = 6, label = "Progress", markerLabel, className = "" }) {
  const clamp = (v) => Math.max(0, Math.min(100, Number(v) || 0));
  const fill = clamp(value);
  const hasMarker = marker !== undefined && marker !== null && Number.isFinite(Number(marker));
  return (
    <div
      className={`sss-micro-progress ${className}`}
      style={{ height }}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(fill * 10) / 10}
      aria-label={hasMarker && markerLabel ? `${label}. ${markerLabel}` : label}
    >
      <span className="sss-micro-progress__fill" style={{ width: `${fill}%`, background: color }} />
      {hasMarker && <span className="sss-micro-progress__marker" style={{ left: `${clamp(marker)}%` }} title={markerLabel} />}
    </div>
  );
}
