import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { HALL_REQUESTED_SLOT_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/hallRequestedSlotStepFlow";
import { tr } from "../../../../../i18n/T";

function HallRequestedSlotWizzard(props) {
  return (
    <ConstraintWizard
      flow={HALL_REQUESTED_SLOT_STEP_FLOW}
      title={tr("Hall requested time windows")}
      category={tr("Hall constraint")}
      type="soft"
      {...props}
    />
  );
}

export default HallRequestedSlotWizzard;
