import { GRADE_SCALE_STEP_FLOW } from "../../../utils/steps/gradeScale/gradeScaleStepFlow";
import GradeScaleWizard from "../GradeScaleWizard";
import { tr } from "../../../i18n/T";

function ScaleWizzard({ handleClose, drawerData }) {
  return (
    <GradeScaleWizard
      mode="create"
      flow={GRADE_SCALE_STEP_FLOW}
      ariaLabel={tr("Grade scale steps")}
      handleClose={handleClose}
      drawerData={drawerData}
    />
  );
}
export default ScaleWizzard;
