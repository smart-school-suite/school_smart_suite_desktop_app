import ConstraintWizard from "../../../../../components/SemesterTimetable/ConstraintWizard/ConstraintWizard";
import { COURSE_REQUESTED_SLOT_STEP_FLOW } from "../../../../../utils/steps/semesterTimetable/courseRequestedSlotStepFlow";
import { tr } from "../../../../../i18n/T";

function CourseRequestedSlotWizzard(props) {
  return (
    <ConstraintWizard
      flow={COURSE_REQUESTED_SLOT_STEP_FLOW}
      title={tr("Course requested time slots")}
      category={tr("Course constraint")}
      type="soft"
      {...props}
    />
  );
}

export default CourseRequestedSlotWizzard;
