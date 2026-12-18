import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { COURSE_DAILY_FREQUENCY_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/courseDailyFrequencyStepFlow";

function CourseDailyFrequencyWizzard(props) {
  return (
    <ConstraintWizard flow={COURSE_DAILY_FREQUENCY_STEP_FLOW} title="Course daily frequency" category="Course constraint" type="soft" {...props} />
  );
}

export default CourseDailyFrequencyWizzard;
