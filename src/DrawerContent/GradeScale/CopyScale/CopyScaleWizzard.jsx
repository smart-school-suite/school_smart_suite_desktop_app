import { COPY_GRADE_SCALE_STEP_FLOW } from "../../../utils/steps/gradeScale/copyGradeScaleStepFlow";
import GradeScaleWizard from "../GradeScaleWizard";
import { tr } from "../../../i18n/T";

function CopyScaleWizzard({ handleClose, drawerData }) {
  return (
    <GradeScaleWizard
      mode="copy"
      flow={COPY_GRADE_SCALE_STEP_FLOW}
      ariaLabel={tr("Copy grade scale steps")}
      handleClose={handleClose}
      drawerData={drawerData}
    />
  );
}
export default CopyScaleWizzard;
