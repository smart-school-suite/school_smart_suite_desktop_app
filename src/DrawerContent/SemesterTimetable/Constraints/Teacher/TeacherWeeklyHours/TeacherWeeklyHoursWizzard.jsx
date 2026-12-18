import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { TEACHER_WEEKLY_HOURS_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/teacherWeeklyHoursStepFlow";

function TeacherWeeklyHoursWizzard(props) {
  return (
    <ConstraintWizard
      flow={TEACHER_WEEKLY_HOURS_STEP_FLOW}
      title="Teacher weekly hours"
      category="Teacher constraint"
      type="soft"
      {...props}
    />
  );
}

export default TeacherWeeklyHoursWizzard;
