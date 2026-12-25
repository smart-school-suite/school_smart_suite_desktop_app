import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { TEACHER_REQUESTED_SLOT_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/teacherRequestedSlotStepFlow";
import { tr } from "../../../../../i18n/T";

function TeacherRequestedSlotWizzard(props) {
  return (
    <ConstraintWizard
      flow={TEACHER_REQUESTED_SLOT_STEP_FLOW}
      title={tr("Teacher requested time windows")}
      category={tr("Teacher constraint")}
      type="soft"
      {...props}
    />
  );
}

export default TeacherRequestedSlotWizzard;
