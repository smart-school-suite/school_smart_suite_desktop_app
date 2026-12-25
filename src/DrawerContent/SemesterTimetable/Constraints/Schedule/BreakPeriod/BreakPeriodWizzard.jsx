import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { BREAK_PERIOD_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/breakPeriodStepFlow";
import { tr } from "../../../../../i18n/T";

function BreakPeriodWizzard(props) {
  return (
    <ConstraintWizard
      flow={BREAK_PERIOD_STEP_FLOW}
      title={tr("Break period")}
      category={tr("Schedule constraint")}
      type="hard"
      {...props}
    />
  );
}

export default BreakPeriodWizzard;
