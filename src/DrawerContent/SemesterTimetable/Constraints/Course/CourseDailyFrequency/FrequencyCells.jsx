import T from "../../../../../i18n/T";
/**
 * A school day as its periods, with the course's most periods filled in. So
 * "2 of 8" reads at a glance. `periods` is the longest day; null draws only
 * the course's periods.
 */
function FrequencyCells({ max, periods, label }) {
  const filled = Number.isInteger(max) ? max : 0;
  const total = Number.isInteger(periods) ? Math.max(periods, filled) : filled;
  if (total === 0) return null;
  return (
    <span className="d-inline-flex align-items-center gap-2 flex-wrap">
      <span className="cw-cells" role="img" aria-label={label ?? `${filled} of ${total} periods`}>
        {Array.from({ length: total }, (_, index) => (
          <span key={index} className={`cw-cell ${index < filled ? "is-least" : "is-free"}`} />
        ))}
      </span>
      {Number.isInteger(periods) && (
        <span className="cw-muted font-size-xs text-nowrap">
          {filled} of {periods} a day
        </span>
      )}
    </span>
  );
}

export function FrequencyLegend() {
  return (
    <span className="cw-legend">
      <span className="cw-legend__item">
        <span className="cw-cell is-least" aria-hidden="true" />
        <T>Most periods of the course</T>
      </span>
      <span className="cw-legend__item">
        <span className="cw-cell is-free" aria-hidden="true" />
        <T>Left for other courses</T>
      </span>
    </span>
  );
}

export default FrequencyCells;
