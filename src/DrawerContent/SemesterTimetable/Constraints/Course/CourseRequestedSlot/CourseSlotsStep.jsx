import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useSemesterCourses } from "../../../../../hooks/semesterTimetableHelper/useSlotSuggestions";
import { isCourseAssigned } from "../../../../../utils/course/courseFilters";
import { REQUEST_CONSTRAINTS, requestEntryOf } from "../../../../../utils/semesterTimetable/requestedSlots";
import { SafePeriodsStep } from "../../RequestedSlots/SafePeriodsStep";
import { tr } from "../../../../../i18n/T";

const config = REQUEST_CONSTRAINTS.course_requested_time_slots;

const listOf = (response) => (Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : []);

/** "Data Structures" -> "DS", "Algorithms" -> "AL". */
const courseInitials = (title = "") => {
  const words = title.split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words.slice(0, 2).map((word) => word[0]).join("") : title.slice(0, 2)).toUpperCase();
};

/** "Abel N." / "Abel N. +1" */
const teachersLabel = (course) => {
  const [first, ...others] = course.teachers ?? [];
  if (!first) return null;
  return others.length ? `${first.name} +${others.length}` : first.name;
};

/**
 * Time slots, day by day and course by course, for the picked courses. A
 * period is offered only when one of the course's teachers is free and a hall
 * of the specialty is free then (the recommender checks both).
 */
function CourseSlotsStep(props) {
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const courseIds = useSelector((state) => requestEntryOf(state.semesterTimetable.soft_constraints, config.key).course_ids);
  const query = useSemesterCourses(schoolSemester?.id);
  const subjects = useMemo(() => {
    const picked = new Set((courseIds ?? []).map(String));
    return listOf(query.data)
      .filter((course) => course && isCourseAssigned(course) && picked.has(String(course.id)))
      .map((course) => ({
        id: course.id,
        name: course.course_title,
        initials: courseInitials(course.course_title),
        caption: [course.course_code, teachersLabel(course)].filter(Boolean).join(" · "),
      }));
  }, [query.data, courseIds]);

  return (
    <SafePeriodsStep
      {...props}
      config={config}
      field="course_id"
      subjects={subjects}
      subjectsLoading={query.isLoading}
      noun={{ one: "course", many: "courses" }}
      chooseStep="COURSE_REQUESTED_SLOT_COURSES"
      chooseLabel={tr("Choose courses")}
    />
  );
}

export default CourseSlotsStep;
