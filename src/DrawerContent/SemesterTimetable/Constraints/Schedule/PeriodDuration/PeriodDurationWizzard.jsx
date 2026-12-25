import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { PERIOD_DURATION_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/periodDurationStepFlow";
import { tr } from "../../../../../i18n/T";

function PeriodDurationWizzard(props) {
  return (
    <ConstraintWizard
      flow={PERIOD_DURATION_STEP_FLOW}
      title={tr("Period duration")}
      category={tr("Schedule constraint")}
      type="hard"
      {...props}
    />
  );
}

export default PeriodDurationWizzard;
