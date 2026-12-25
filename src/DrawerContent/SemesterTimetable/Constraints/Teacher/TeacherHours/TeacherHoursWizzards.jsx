import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import {
  TEACHER_DAILY_HOURS_STEP_FLOW,
  TEACHER_WEEKLY_HOURS_STEP_FLOW,
} from "../../../../../utils/steps/semesterTimetable/teacherHoursStepFlow";
import { tr } from "../../../../../i18n/T";

export function TeacherWeeklyHoursWizzard(props) {
  return (
    <ConstraintWizard flow={TEACHER_WEEKLY_HOURS_STEP_FLOW} title={tr("Teacher weekly hours")} category={tr("Teacher constraint")} type="soft" {...props} />
  );
}

export function TeacherDailyHoursWizzard(props) {
  return (
    <ConstraintWizard flow={TEACHER_DAILY_HOURS_STEP_FLOW} title={tr("Teacher daily hours")} category={tr("Teacher constraint")} type="soft" {...props} />
  );
}
