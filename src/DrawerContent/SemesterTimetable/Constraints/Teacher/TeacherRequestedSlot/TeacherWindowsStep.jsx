import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useGetTeachersSemesterId } from "../../../../../hooks/semesterTimetableHelper/useGetTeachersSemesterId";
import { REQUEST_CONSTRAINTS, requestEntryOf } from "../../../../../utils/semesterTimetable/requestedSlots";
import { SafePeriodsStep } from "../../RequestedSlots/SafePeriodsStep";
import { teacherCardsFrom } from "../../RequestedSlots/useRequestOptions";
import { tr } from "../../../../../i18n/T";

const config = REQUEST_CONSTRAINTS.teacher_requested_time_windows;

/** Time windows, day by day and teacher by teacher, for the picked teachers. */
function TeacherWindowsStep(props) {
  const schoolSemester = useSelector((state) => state.semesterTimetable.schoolSemester);
  const teacherIds = useSelector((state) => requestEntryOf(state.semesterTimetable.soft_constraints, config.key).teacher_ids);
  const query = useGetTeachersSemesterId(schoolSemester?.id);
  const subjects = useMemo(() => {
    const picked = new Set((teacherIds ?? []).map(String));
    return teacherCardsFrom(query.data)
      .filter((teacher) => picked.has(String(teacher.id)))
      .map((teacher) => ({ id: teacher.id, name: teacher.name }));
  }, [query.data, teacherIds]);

  return (
    <SafePeriodsStep
      {...props}
      config={config}
      field="teacher_id"
      subjects={subjects}
      subjectsLoading={query.isLoading}
      noun={{ one: "teacher", many: "teachers" }}
      chooseStep="TEACHER_REQUESTED_SLOT_TEACHERS"
      chooseLabel={tr("Choose teachers")}
    />
  );
}

export default TeacherWindowsStep;
