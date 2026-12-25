import TeacherRequestedSlotBuilderStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherRequestedSlot/TeacherRequestedSlotBuilderStep";
import TeacherRequestedSlotDayStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherRequestedSlot/TeacherRequestedSlotDayStep";
import TeacherRequestedSlotIntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherRequestedSlot/TeacherRequestedSlotIntroductionStep";
import TeacherRequestedSlotTeachersStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherRequestedSlot/TeacherRequestedSlotTeachersStep";
import TeacherRequestedSlotReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherRequestedSlot/TeacherRequestedSlotReviewStep";
import { tr } from "../../../i18n/T";
export const TEACHER_REQUESTED_SLOT_STEP_FLOW = [
  {
    step: "TEACHER_REQUESTED_SLOT_INTRODUCTION_STEP",
    get title() { return tr("Overview"); },
    get label() { return tr("Teacher Requested Slot Introduction Step"); },
    component: TeacherRequestedSlotIntroductionStep,
  },
  {
    step: "TEACHER_REQUESTED_SLOT_DAYS",
    get title() { return tr("Days"); },
    get label() { return tr("Teacher Requested Slot Days"); },
    component: TeacherRequestedSlotDayStep,
  },
  {
    step: "TEACHER_REQUESTED_SLOT_TEACHERS",
    get title() { return tr("Teachers"); },
    get label() { return tr("Teacher Requested Slot Teachers"); },
    component: TeacherRequestedSlotTeachersStep,
  },
  {
    step: "TEACHER_REQUESTED_SLOT_BUILDER_STEP",
    get title() { return tr("Requests"); },
    get label() { return tr("Teacher Requested Slot Builder Step"); },
    component: TeacherRequestedSlotBuilderStep,
  },
  {
    step: "TEACHER_REQUESTED_SLOT_REVIEW_STEP",
    get title() { return tr("Review & save"); },
    get label() { return tr("Teacher Requested Slot Review Step"); },
    component: TeacherRequestedSlotReviewStep,
  },
];
