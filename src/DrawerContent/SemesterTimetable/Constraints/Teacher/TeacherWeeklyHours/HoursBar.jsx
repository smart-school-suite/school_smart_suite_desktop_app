import { formatHours, isValidHours } from "./weeklyHours";

/**
 * A teacher's week against their maximum: hours already taught elsewhere,
 * then what is left for this timetable. Over the maximum shows in red.
 */
function HoursBar({ max, elsewhere = 0, label, scaleTo }) {
  const limit = isValidHours(max) ? max : null;
  // `scaleTo` puts bars of a list on one scale, so they compare.
  const scale = Math.max(limit ?? 0, elsewhere, scaleTo ?? 0, 1);
  const busyShare = Math.min(elsewhere, limit ?? elsewhere) / scale;
  const overShare = limit !== null && elsewhere > limit ? (elsewhere - limit) / scale : 0;
  const leftShare = limit !== null ? Math.max(0, limit - elsewhere) / scale : 0;
  const left = limit !== null ? Math.max(0, limit - elsewhere) : null;

  return (
    <span className="cw-hours">
      <span className="cw-hours__bar" role="img" aria-label={label ?? summary(limit, elsewhere, left)}>
        {busyShare > 0 && <span className="cw-hours__seg is-busy" style={{ width: `${busyShare * 100}%` }} />}
        {overShare > 0 && <span className="cw-hours__seg is-over" style={{ width: `${overShare * 100}%` }} />}
        {leftShare > 0 && <span className="cw-hours__seg is-left" style={{ width: `${leftShare * 100}%` }} />}
      </span>
      <span className={`cw-hours__text ${left === 0 ? "is-over" : ""}`}>{summary(limit, elsewhere, left)}</span>
    </span>
  );
}

const summary = (limit, elsewhere, left) => {
  if (limit === null) return elsewhere > 0 ? `${formatHours(elsewhere)} elsewhere` : "No maximum";
  if (left === 0) return elsewhere > 0 ? `${formatHours(elsewhere)} elsewhere, none left` : "None left";
  return elsewhere > 0 ? `${formatHours(left)} left · ${formatHours(elsewhere)} elsewhere` : `Up to ${formatHours(limit)}`;
};

export function HoursLegend() {
  return (
    <span className="cw-legend">
      <span className="cw-legend__item">
        <span className="cw-hours__swatch is-busy" aria-hidden="true" />
        Taught elsewhere
      </span>
      <span className="cw-legend__item">
        <span className="cw-hours__swatch is-left" aria-hidden="true" />
        Left for this timetable
      </span>
    </span>
  );
}

export default HoursBar;
