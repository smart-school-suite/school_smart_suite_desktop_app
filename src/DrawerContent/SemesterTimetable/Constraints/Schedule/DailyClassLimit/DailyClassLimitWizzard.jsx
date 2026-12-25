import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { DAILY_CLASS_LIMIT_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/dailyClassLimitStepFlow";
import { tr } from "../../../../../i18n/T";

function DailyClassLimitWizzard(props) {
  return (
    <ConstraintWizard
      flow={DAILY_CLASS_LIMIT_STEP_FLOW}
      title={tr("Classes per day")}
      category={tr("Schedule constraint")}
      type="soft"
      {...props}
    />
  );
}

export default DailyClassLimitWizzard;
