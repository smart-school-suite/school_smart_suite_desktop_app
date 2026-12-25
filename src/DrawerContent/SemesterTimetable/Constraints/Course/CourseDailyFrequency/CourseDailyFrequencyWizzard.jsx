import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { COURSE_DAILY_FREQUENCY_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/courseDailyFrequencyStepFlow";
import { tr } from "../../../../../i18n/T";

function CourseDailyFrequencyWizzard(props) {
  return (
    <ConstraintWizard flow={COURSE_DAILY_FREQUENCY_STEP_FLOW} title={tr("Course daily frequency")} category={tr("Course constraint")} type="soft" {...props} />
  );
}

export default CourseDailyFrequencyWizzard;
