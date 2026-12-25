import RequestedAssignmentBuilderStep from "../../../DrawerContent/SemesterTimetable/Constraints/RequestedAssignment/RequestedAssignmentBuilderStep";
import RequestedAssignmentDayStep from "../../../DrawerContent/SemesterTimetable/Constraints/RequestedAssignment/RequestedAssignmentDayStep";
import RequestedAssignmentIntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/RequestedAssignment/RequestedAssignmentIntroductionStep";
import RequestedAssignmentReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/RequestedAssignment/RequestedAssignmentReviewStep";
import { tr } from "../../../i18n/T";

export const REQUESTED_ASSIGNMENT_STEP_FLOW = [
  {
    step: "REQUESTED_ASSIGNMENT_INTRODUCTION_STEP",
    get title() { return tr("Overview"); },
    get label() { return tr("Requested Assignment Introduction Step"); },
    component: RequestedAssignmentIntroductionStep,
  },
  {
    step: "REQUESTED_ASSIGNMENT_DAYS",
    get title() { return tr("Days"); },
    get label() { return tr("Requested Assigment Days"); },
    component: RequestedAssignmentDayStep,
  },
  {
    step: "REQUESTED_ASSIGNMENT_BUILDER_STEP",
    get title() { return tr("Requests"); },
    get label() { return tr("Requested Assignment Builder Step"); },
    component: RequestedAssignmentBuilderStep,
  },
  {
    step: "REQUESTED_ASSIGNMENT_REVIEW_STEP",
    get title() { return tr("Review & save"); },
    get label() { return tr("Requested Assignment Review Step"); },
    component: RequestedAssignmentReviewStep,
  },
];
