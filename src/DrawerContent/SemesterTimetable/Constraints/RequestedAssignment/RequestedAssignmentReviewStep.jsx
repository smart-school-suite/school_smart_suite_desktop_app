import { REQUEST_CONSTRAINTS } from "../../../../utils/semesterTimetable/requestedSlots";
import { TimelineReviewStep } from "../RequestedSlots/TimelineReviewStep";
import { tr } from "../../../../i18n/T";

// The course names the lesson in its period; its teacher and hall were chosen with it.
const lessonLabel = (request) => request.course_name ?? tr("Requested lesson");

/** Each day with assignments, in full, with each requested lesson in its period. */
function RequestedAssignmentReviewStep(props) {
  return (
    <TimelineReviewStep
      {...props}
      config={REQUEST_CONSTRAINTS.requested_assignments}
      field="course_id"
      nameOf={{}}
      labelOf={lessonLabel}
      noun={{ one: "course", many: "courses" }}
      builderStep="REQUESTED_ASSIGNMENT_BUILDER_STEP"
      savedTitle={tr("Assignments saved")}
    />
  );
}

export default RequestedAssignmentReviewStep;
