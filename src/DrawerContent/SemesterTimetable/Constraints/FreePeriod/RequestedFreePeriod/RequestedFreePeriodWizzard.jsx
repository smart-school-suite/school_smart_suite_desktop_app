import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { REQUESTED_FREE_PERIOD_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/requestedFreePeriodStepFlow";
import { tr } from "../../../../../i18n/T";

function RequestedFreePeriodWizzard(props) {
  return (
    <ConstraintWizard
      flow={REQUESTED_FREE_PERIOD_STEP_FLOW}
      title={tr("Requested free periods")}
      category={tr("Schedule constraint")}
      type="soft"
      {...props}
    />
  );
}

export default RequestedFreePeriodWizzard;
