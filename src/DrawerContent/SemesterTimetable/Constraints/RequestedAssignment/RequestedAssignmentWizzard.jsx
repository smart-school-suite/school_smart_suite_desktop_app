import ConstraintWizard from "../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { REQUESTED_ASSIGNMENT_STEP_FLOW } from "../../../../utils/steps/semesterTimetable/requestedAssignmentStep";
import { tr } from "../../../../i18n/T";

function RequestedAssignmentWizzard(props) {
  return (
    <ConstraintWizard
      flow={REQUESTED_ASSIGNMENT_STEP_FLOW}
      title={tr("Requested assignments")}
      category={tr("Assignment constraint")}
      type="soft"
      {...props}
    />
  );
}

export default RequestedAssignmentWizzard;
