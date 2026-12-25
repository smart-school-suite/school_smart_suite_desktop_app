import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { OPERATIONAL_PERIOD_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/operationalPeriodStepFlow";
import { tr } from "../../../../../i18n/T";

function OperationalPeriodWizzard(props) {
  return (
    <ConstraintWizard
      flow={OPERATIONAL_PERIOD_STEP_FLOW}
      title={tr("Operational period")}
      category={tr("Schedule constraint")}
      type="hard"
      {...props}
    />
  );
}

export default OperationalPeriodWizzard;
