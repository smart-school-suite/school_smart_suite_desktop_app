import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import {
  TEACHER_DAILY_HOURS_STEP_FLOW,
  TEACHER_WEEKLY_HOURS_STEP_FLOW,
} from "../../../../../utils/steps/semesterTimetable/teacherHoursStepFlow";

export function TeacherWeeklyHoursWizzard(props) {
  return (
    <ConstraintWizard flow={TEACHER_WEEKLY_HOURS_STEP_FLOW} title="Teacher weekly hours" category="Teacher constraint" type="soft" {...props} />
  );
}

export function TeacherDailyHoursWizzard(props) {
  return (
    <ConstraintWizard flow={TEACHER_DAILY_HOURS_STEP_FLOW} title="Teacher daily hours" category="Teacher constraint" type="soft" {...props} />
  );
}
