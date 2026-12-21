import { UPDATE_GRADE_SCALE_STEP_FLOW } from "../../../utils/steps/gradeScale/updateGradeScaleStepFlow";
import GradeScaleWizard from "../GradeScaleWizard";
import { tr } from "../../../i18n/T";

function UpdateGradeScaleWizzard({ handleClose, drawerData }) {
  return (
    <GradeScaleWizard
      mode="update"
      flow={UPDATE_GRADE_SCALE_STEP_FLOW}
      ariaLabel={tr("Grade scale steps")}
      handleClose={handleClose}
      drawerData={drawerData}
    />
  );
}
export default UpdateGradeScaleWizzard;
