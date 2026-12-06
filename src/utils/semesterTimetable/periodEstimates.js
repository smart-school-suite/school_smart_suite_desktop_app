import { breaksForDay, layoutDay } from "./periodLayout";
import { minutesBetween, toMinutes } from "./timeUtils";

/** Opening and closing time for a day, honouring operational exceptions. */
export const resolveOperatingWindow = (operationalPeriod, day) => {
  const exception = operationalPeriod.day_exceptions.find(
    (item) => item.day === day,
  );
  const source = exception ?? operationalPeriod;
  return minutesBetween(source.start_time?.value, source.end_time?.value);
};

/** Break minutes for a day, honouring no-break and custom-break days. */
export const resolveBreakMinutes = (breakPeriod, day) => {
  if (breakPeriod.no_break_exceptions.includes(day)) return 0;
  const custom = breakPeriod.day_exceptions.find((item) => item.day === day);
  const source = custom ?? breakPeriod;
  return minutesBetween(source.start_time?.value, source.end_time?.value) ?? 0;
};

/**
 * Number of full teaching periods in a day, laid out around every break the
 * way generation does it, or null when the operating hours or duration are
 * unknown.
 */
export const estimatePeriodsForDay = ({
  operationalPeriod,
  breakPeriod,
  day,
  durationMinutes,
}) => {
  const exception = operationalPeriod.day_exceptions.find((item) => item.day === day);
  const source = exception ?? operationalPeriod;
  const open = toMinutes(source.start_time?.value);
  const close = toMinutes(source.end_time?.value);
  if (open === null || close === null || close <= open || !durationMinutes) return null;
  return layoutDay(open, close, Number(durationMinutes), breaksForDay(breakPeriod, day)).periods.length;
};
