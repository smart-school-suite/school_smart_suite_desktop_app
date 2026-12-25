import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useGetTeachersSemesterId } from "../../../../../hooks/semesterTimetableHelper/useGetTeachersSemesterId";
import { REQUEST_CONSTRAINTS } from "../../../../../utils/semesterTimetable/requestedSlots";
import { TimelineReviewStep } from "../../RequestedSlots/TimelineReviewStep";
import { teacherCardsFrom } from "../../RequestedSlots/useRequestOptions";
import { tr } from "../../../../../i18n/T";

/** Each day with time windows, in full, with the teacher's name in each window. */
function TeacherRequestedSlotReviewStep(props) {
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const query = useGetTeachersSemesterId(schoolSemester?.id);
  const nameOf = useMemo(
    () => Object.fromEntries(teacherCardsFrom(query.data).map((teacher) => [String(teacher.id), teacher.name])),
    [query.data],
  );

  return (
    <TimelineReviewStep
      {...props}
      config={REQUEST_CONSTRAINTS.teacher_requested_time_windows}
      field="teacher_id"
      nameOf={nameOf}
      noun={{ one: "teacher", many: "teachers" }}
      builderStep="TEACHER_REQUESTED_SLOT_BUILDER_STEP"
      savedTitle={tr("Time windows saved")}
    />
  );
}

export default TeacherRequestedSlotReviewStep;
