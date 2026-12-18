import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useSemesterCourses } from "../../../../../hooks/semesterTimetableHelper/useSlotSuggestions";
import { useSchoolDays } from "../../Schedule/DailyClassLimit/dailyClassLimits";

const EMPTY = Object.freeze({ enabled: false, max_frequency: null, course_exceptions: [] });

export const MAX_FREQUENCY = 12;

const listOf = (response) => (Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : []);

/** A whole number of periods, at least one. */
export const isValidFrequency = (value) => Number.isInteger(value) && value >= 1;

/** "2 periods", "1 period". */
export const formatPeriods = (value) => `${value ?? "—"} ${value === 1 ? "period" : "periods"}`;

/** The maximum a course uses: its own when it differs, the default otherwise. */
export const maxFor = (limits, courseId) => {
  const exception = (limits.course_exceptions ?? []).find((item) => String(item.course_id) === String(courseId));
  return { max: (exception ?? limits).max_frequency, isCustom: Boolean(exception) };
};

/** The saved limit, the semester's courses and the periods of the longest school day. */
export function useCourseFrequency() {
  const limits = useSelector((state) => state.semesterTimetable.soft_constraints?.course_daily_frequency) ?? EMPTY;
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const query = useSemesterCourses(schoolSemester?.id);
  const courses = useMemo(() => listOf(query.data).filter(Boolean), [query.data]);
  const { days, periods } = useSchoolDays();
  const known = days.length > 0 && days.every((day) => Number.isInteger(periods[day]));
  const dayPeriods = known ? Math.max(...days.map((day) => periods[day])) : null;

  return { limits, courses, query, dayPeriods };
}
