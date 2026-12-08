import { useMemo } from "react";
import { useGetSemesterTimetablePeriods as usePeriods } from "../../../../hooks/semesterTimetable/useSemesterTimetablePeriodDuration";
import { periodMinutesFor } from "../../../../utils/semesterTimetable/requestedSlots";
import { breaksForDay } from "../../../../utils/semesterTimetable/periodLayout";
import { fromMinutes, toMinutes } from "../../../../utils/semesterTimetable/timeUtils";

/** The API's id for the day's period length (falls back to the first one). */
export function usePeriodDurationId(hard, day) {
  const periods = usePeriods();
  const minutes = periodMinutesFor(hard.schedule_period_duration_minutes, day);
  return useMemo(() => {
    const list = periods.data?.data ?? [];
    return (list.find((period) => period.minutes === Number(minutes)) ?? list[0])?.id ?? null;
  }, [periods.data, minutes]);
}

/**
 * The recommender payload for one day: the day's span, length and breaks, so
 * the API lays out exactly the periods `layout` holds.
 */
export const availabilityPayload = ({ day, layout, hard, periodId, schoolSemesterId, ...subject }) => {
  const items = [...layout.periods, ...layout.breaks];
  return {
    day,
    period_duration_id: periodId,
    school_semester_id: schoolSemesterId,
    start_time: fromMinutes(Math.min(...items.map((item) => item.start))),
    end_time: fromMinutes(Math.max(...items.map((item) => item.end))),
    breaks: breaksForDay(hard.break_period, day).map((item) => ({
      start_time: fromMinutes(item.start),
      end_time: fromMinutes(item.end),
    })),
    ...Object.fromEntries(Object.entries(subject).filter(([, value]) => value)),
  };
};

const overlaps = (a, b) => a.start < b.end && b.start < a.end;

/** Why a period is busy, from the recommender's `unavailable` list. */
export const busyReasons = (data, period) =>
  (data?.unavailable ?? [])
    .filter((slot) => overlaps(period, { start: toMinutes(slot.start_time), end: toMinutes(slot.end_time) }))
    .flatMap((slot) => slot.reasons ?? ["Busy"]);
