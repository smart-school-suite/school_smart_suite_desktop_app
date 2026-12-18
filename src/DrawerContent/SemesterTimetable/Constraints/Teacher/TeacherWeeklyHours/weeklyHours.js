import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useGetTeachersSemesterId } from "../../../../../hooks/semesterTimetableHelper/useGetTeachersSemesterId";
import { useSchoolDays } from "../../Schedule/DailyClassLimit/dailyClassLimits";
import { teacherCardsFrom } from "../../RequestedSlots/useRequestOptions";

const EMPTY_HOURS = Object.freeze({ enabled: false, max_hours: null, teacher_exceptions: [] });

export const MAX_WEEKLY_HOURS = 80;

/** A whole number of hours, at least one. */
export const isValidHours = (value) => Number.isInteger(value) && value >= 1;

/** "18 h", "2.5 h". */
export const formatHours = (value) => `${Math.round((Number(value) || 0) * 100) / 100} h`;

/** The maximum a teacher uses: their own when they differ, the default otherwise. */
export const maxFor = (hours, teacherId) => {
  const exception = (hours.teacher_exceptions ?? []).find((item) => String(item.teacher_id) === String(teacherId));
  return { max: (exception ?? hours).max_hours, isCustom: Boolean(exception) };
};

/**
 * The saved weekly hours, the semester's teachers (with the hours each one
 * already teaches in other timetables) and how many teaching hours the school
 * week holds.
 */
export function useWeeklyHours() {
  const hours = useSelector((state) => state.semesterTimetable.soft_constraints?.teacher_weekly_hours) ?? EMPTY_HOURS;
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const duration = useSelector((state) => state.semesterTimetable.hard_constraints.schedule_period_duration_minutes);
  const query = useGetTeachersSemesterId(schoolSemester?.id);
  const teachers = useMemo(
    () =>
      teacherCardsFrom(query.data).map((teacher) => ({
        ...teacher,
        busy_hours_elsewhere: Number(teacher.busy_hours_elsewhere) || 0,
      })),
    [query.data],
  );
  const { days, periods } = useSchoolDays();

  // Teaching hours in the school week, when operating hours and period length are set.
  const weekHours = useMemo(() => {
    if (days.some((day) => !Number.isInteger(periods[day]))) return null;
    const minutes = days.reduce((total, day) => {
      const length = (duration?.day_exceptions ?? []).find((item) => item.day === day)?.duration_minutes ?? duration?.duration_minutes;
      return total + periods[day] * (Number(length) || 0);
    }, 0);
    return minutes > 0 ? Math.round((minutes / 60) * 10) / 10 : null;
  }, [days, periods, duration]);

  return { hours, teachers, query, weekHours };
}

/** Teachers whose maximum is already used up, or nearly, by teaching elsewhere. */
export const teachersAtLimit = (teachers, hours) =>
  teachers.filter((teacher) => {
    const { max } = maxFor(hours, teacher.id);
    return isValidHours(max) && teacher.busy_hours_elsewhere >= max;
  });
