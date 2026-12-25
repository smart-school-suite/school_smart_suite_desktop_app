import { formatHours, isValidHours } from "./teacherHours";
import T, { tr } from "../../../../../i18n/T";

/**
 * A teacher's week against their maximum: hours already taught elsewhere,
 * then what is left for this timetable. Over the maximum shows in red.
 */
function HoursBar({ max, elsewhere = 0, label, scaleTo, elsewhereDay = null }) {
  const limit = isValidHours(max) ? max : null;
  // `scaleTo` puts bars of a list on one scale, so they compare.
  const scale = Math.max(limit ?? 0, elsewhere, scaleTo ?? 0, 1);
  const busyShare = Math.min(elsewhere, limit ?? elsewhere) / scale;
  const overShare = limit !== null && elsewhere > limit ? (elsewhere - limit) / scale : 0;
  const leftShare = limit !== null ? Math.max(0, limit - elsewhere) / scale : 0;
  const left = limit !== null ? Math.max(0, limit - elsewhere) : null;

  return (
    <span className="cw-hours">
      <span className="cw-hours__bar" role="img" aria-label={label ?? summary(limit, elsewhere, left, elsewhereDay)}>
        {busyShare > 0 && <span className="cw-hours__seg is-busy" style={{ width: `${busyShare * 100}%` }} />}
        {overShare > 0 && <span className="cw-hours__seg is-over" style={{ width: `${overShare * 100}%` }} />}
        {leftShare > 0 && <span className="cw-hours__seg is-left" style={{ width: `${leftShare * 100}%` }} />}
      </span>
      <span className={`cw-hours__text ${left === 0 ? "is-over" : ""}`}>{summary(limit, elsewhere, left, elsewhereDay)}</span>
    </span>
  );
}

// `elsewhereDay` names the day the hours elsewhere fall on (daily hours).
const summary = (limit, elsewhere, left, elsewhereDay) => {
  const busy = `${formatHours(elsewhere)} elsewhere${elsewhereDay ? ` ${elsewhereDay}` : ""}`;
  if (limit === null) return elsewhere > 0 ? busy : tr("No maximum");
  if (left === 0) return elsewhere > 0 ? tr("{{busy}}, none left", { busy }) : tr("None left");
  return elsewhere > 0 ? `${formatHours(left)} left · ${busy}` : tr("Up to {{formatHours}}", { formatHours: formatHours(limit) });
};

export function HoursLegend() {
  return (
    <span className="cw-legend">
      <span className="cw-legend__item">
        <span className="cw-hours__swatch is-busy" aria-hidden="true" />
        <T>Taught elsewhere</T>
      </span>
      <span className="cw-legend__item">
        <span className="cw-hours__swatch is-left" aria-hidden="true" />
        <T>Left for this timetable</T>
      </span>
    </span>
  );
}

export default HoursBar;
