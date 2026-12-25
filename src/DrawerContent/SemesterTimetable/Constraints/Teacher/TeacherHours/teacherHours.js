import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useGetTeachersSemesterId } from "../../../../../hooks/semesterTimetableHelper/useGetTeachersSemesterId";
import { dayLabel } from "../../../../../utils/semesterTimetable/timeUtils";
import { useSchoolDays } from "../../Schedule/DailyClassLimit/dailyClassLimits";
import { teacherCardsFrom } from "../../RequestedSlots/useRequestOptions";
import { tr } from "../../../../../i18n/T";

const EMPTY_HOURS = Object.freeze({ enabled: false, max_hours: null, teacher_exceptions: [] });

/**
 * The two teacher hour limits share one wizard. Each config says which saved
 * setting it edits, its wording, and which hours taught elsewhere count:
 * the whole week, or the teacher's busiest school day.
 */
export const TEACHER_HOURS = {
  teacher_weekly_hours: {
    key: "teacher_weekly_hours",
    name: "weekly hours",
    per: "a week",
    upTo: 80,
    example: { max: 18, elsewhere: 6 },
    intro: {
      get title() { return tr("How many hours can a teacher teach in a week?"); },
      get elsewhere() { return tr("Lessons in other semesters' timetables and joint courses count too."); },
    },
    elsewhereOf: (teacher) => ({ hours: Number(teacher.busy_hours_elsewhere) || 0, day: null }),
  },
  teacher_daily_hours: {
    key: "teacher_daily_hours",
    name: "daily hours",
    per: "a day",
    upTo: 24,
    example: { max: 6, elsewhere: 2 },
    intro: {
      get title() { return tr("How many hours can a teacher teach in a day?"); },
      get elsewhere() { return tr("Lessons that day in other semesters' timetables and joint courses count too."); },
    },
    // The busiest school day elsewhere decides how much is left on any day.
    elsewhereOf: (teacher, days) =>
      days.reduce(
        (busiest, day) => {
          const hours = Number(teacher.busy_hours_by_day?.[day]) || 0;
          return hours > busiest.hours ? { hours, day } : busiest;
        },
        { hours: 0, day: null },
      ),
  },
};

/** A whole number of hours, at least one. */
export const isValidHours = (value) => Number.isInteger(value) && value >= 1;

/** "18 h", "2.5 h". */
export const formatHours = (value) => `${Math.round((Number(value) || 0) * 100) / 100} h`;

/** The maximum a teacher uses: their own when they differ, the default otherwise. */
export const maxFor = (hours, teacherId) => {
  const exception = (hours.teacher_exceptions ?? []).find((item) => String(item.teacher_id) === String(teacherId));
  return { max: (exception ?? hours).max_hours, isCustom: Boolean(exception) };
};

/** "on Monday": the day hours elsewhere fall on, for daily hours. */
export const elsewhereDay = ({ day }) => (day ? `on ${dayLabel(day)}` : null);

/**
 * The saved limit, the semester's teachers (each with `elsewhere`: the hours
 * already taught in other timetables that count against it) and how many
 * teaching hours the school week, or its longest day, holds.
 */
export function useTeacherHours(config) {
  const hours = useSelector((state) => state.semesterTimetable.soft_constraints?.[config.key]) ?? EMPTY_HOURS;
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const duration = useSelector((state) => state.semesterTimetable.hard_constraints.schedule_period_duration_minutes);
  const query = useGetTeachersSemesterId(schoolSemester?.id);
  const { days, periods } = useSchoolDays();
  const teachers = useMemo(
    () => teacherCardsFrom(query.data).map((teacher) => ({ ...teacher, elsewhere: config.elsewhereOf(teacher, days) })),
    [query.data, config, days],
  );

  // Teaching hours of each school day, when operating hours and period length are set.
  const capacity = useMemo(() => {
    if (days.some((day) => !Number.isInteger(periods[day]))) return null;
    const perDay = days.map((day) => {
      const length = (duration?.day_exceptions ?? []).find((item) => item.day === day)?.duration_minutes ?? duration?.duration_minutes;
      return (periods[day] * (Number(length) || 0)) / 60;
    });
    const total = config.key === "teacher_daily_hours" ? Math.max(0, ...perDay) : perDay.reduce((sum, value) => sum + value, 0);
    return total > 0 ? Math.round(total * 10) / 10 : null;
  }, [days, periods, duration, config.key]);

  return { hours, teachers, query, capacity };
}

/** Teachers whose maximum is already used up by teaching elsewhere. */
export const teachersAtLimit = (teachers, hours) =>
  teachers.filter((teacher) => {
    const { max } = maxFor(hours, teacher.id);
    return isValidHours(max) && teacher.elsewhere.hours >= max;
  });
