import { useSelector } from "react-redux";
import { estimatePeriodsForDay } from "../../../../../utils/semesterTimetable/periodEstimates";
import { resolveScheduleDays } from "../../../../../utils/semesterTimetable/timeUtils";

const EMPTY_LIMITS = Object.freeze({ enabled: false, min_periods: null, max_periods: null, day_exceptions: [] });

/** Both limits set and the fewest not above the most. */
export const isValidLimit = (item) =>
  Number.isInteger(item?.min_periods) && Number.isInteger(item?.max_periods) && item.min_periods <= item.max_periods;

/** "4–7 classes", or "5 classes" when both limits are the same. */
export const formatLimits = ({ min_periods: min, max_periods: max }) =>
  min === max ? `${min ?? "—"} classes` : `${min ?? "—"}–${max ?? "—"} classes`;

/** The limits a day uses: its own when it differs, the default otherwise. */
export const limitsForDay = (limits, day) => {
  const exception = (limits.day_exceptions ?? []).find((item) => item.day === day);
  return { min_periods: (exception ?? limits).min_periods, max_periods: (exception ?? limits).max_periods, isCustom: Boolean(exception) };
};

/**
 * The school days and how many periods each one has, laid out with the
 * operating hours, the period length of that day and every break, the way
 * generation does it (null while those are not set up).
 */
export function useSchoolDays() {
  const hard = useSelector((state) => state.semesterTimetable.hard_constraints);
  // Saved timetable state from before this constraint existed has no entry for it.
  const limits =
    useSelector((state) => state.semesterTimetable.soft_constraints?.schedule_periods_per_day) ?? EMPTY_LIMITS;
  const duration = hard.schedule_period_duration_minutes;
  const days = resolveScheduleDays(hard.operational_period.operational_days);
  const periods = Object.fromEntries(
    days.map((day) => [
      day,
      estimatePeriodsForDay({
        operationalPeriod: hard.operational_period,
        breakPeriod: hard.break_period,
        day,
        durationMinutes: (duration.day_exceptions ?? []).find((item) => item.day === day)?.duration_minutes ?? duration.duration_minutes,
      }),
    ]),
  );
  // Each day with the limits it uses and its periods, ready for WeekPreview.
  const rows = days.map((day) => ({ day, ...limitsForDay(limits, day), periods: periods[day] }));
  return { days, periods, limits, rows };
}

/**
 * What each period of a day becomes under its limits, as a list of cell
 * states: "least" up to the fewest classes, "upto" up to the most, "free"
 * after that, and "short" for the classes the day has no period for.
 * "unset" while the limits are incomplete.
 */
export function dayCells({ periods, min_periods: min, max_periods: max }) {
  if (!Number.isInteger(periods)) return [];
  if (!isValidLimit({ min_periods: min, max_periods: max })) return Array(periods).fill("unset");
  return Array.from({ length: Math.max(periods, min) }, (_, index) => {
    if (index >= periods) return "short";
    if (index < min) return "least";
    if (index < max) return "upto";
    return "free";
  });
}

/** How far a day is from its limits: classes it can't reach, periods left free. */
export const dayFit = ({ periods, min_periods: min, max_periods: max }) => ({
  short: Number.isInteger(periods) && Number.isInteger(min) ? Math.max(0, min - periods) : 0,
  free: Number.isInteger(periods) && Number.isInteger(max) ? Math.max(0, periods - max) : 0,
});
