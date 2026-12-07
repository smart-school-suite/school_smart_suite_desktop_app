import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { DAILY_CLASS_LIMIT_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/dailyClassLimitStepFlow";

function DailyClassLimitWizzard(props) {
  return (
    <ConstraintWizard
      flow={DAILY_CLASS_LIMIT_STEP_FLOW}
      title="Classes per day"
      category="Schedule constraint"
      type="soft"
      {...props}
    />
  );
}

export default DailyClassLimitWizzard;
