import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useSemesterCourses } from "../../../../../hooks/semesterTimetableHelper/useSlotSuggestions";
import { REQUEST_CONSTRAINTS } from "../../../../../utils/semesterTimetable/requestedSlots";
import { TimelineReviewStep } from "../../RequestedSlots/TimelineReviewStep";
import { tr } from "../../../../../i18n/T";

const listOf = (response) => (Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : []);

/** Each day with time slots, in full, with the course's title in each slot. */
function CourseRequestedSlotReviewStep(props) {
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const query = useSemesterCourses(schoolSemester?.id);
  const nameOf = useMemo(
    () => Object.fromEntries(listOf(query.data).filter(Boolean).map((course) => [String(course.id), course.course_title])),
    [query.data],
  );

  return (
    <TimelineReviewStep
      {...props}
      config={REQUEST_CONSTRAINTS.course_requested_time_slots}
      field="course_id"
      nameOf={nameOf}
      noun={{ one: "course", many: "courses" }}
      builderStep="COURSE_REQUESTED_SLOT_BUILDER_STEP"
      savedTitle={tr("Time slots saved")}
    />
  );
}

export default CourseRequestedSlotReviewStep;
