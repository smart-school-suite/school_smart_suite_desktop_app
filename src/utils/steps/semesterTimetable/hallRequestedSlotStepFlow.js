import HallRequestedSlotBuilderStep from "../../../DrawerContent/SemesterTimetable/Constraints/Hall/HallRequestedSlot/HallRequestedSlotBuilderStep";
import HallRequestedSlotDayStep from "../../../DrawerContent/SemesterTimetable/Constraints/Hall/HallRequestedSlot/HallRequestedSlotDayStep";
import HallRequestedSlotIntroduction from "../../../DrawerContent/SemesterTimetable/Constraints/Hall/HallRequestedSlot/HallRequestedSlotIntroductionStep";
import HallRequestedSlotHallsStep from "../../../DrawerContent/SemesterTimetable/Constraints/Hall/HallRequestedSlot/HallRequestedSlotHallsStep";
import HallRequestedSlotReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Hall/HallRequestedSlot/HallRequestedSlotReviewStep";
import { tr } from "../../../i18n/T";

export const HALL_REQUESTED_SLOT_STEP_FLOW = [
  {
    step: "HALL_REQUESTED_SLOT_INTRODUCTION_STEP",
    get title() { return tr("Overview"); },
    get label() { return tr("Hall Requested Slot Introduction Step"); },
    component: HallRequestedSlotIntroduction,
  },
  {
    step: "HALL_REQUESTED_SLOT_DAYS",
    get title() { return tr("Days"); },
    get label() { return tr("Requested Assigment Days"); },
    component: HallRequestedSlotDayStep,
  },
  {
    step: "HALL_REQUESTED_SLOT_HALLS",
    get title() { return tr("Halls"); },
    get label() { return tr("Hall Requested Slot Halls"); },
    component: HallRequestedSlotHallsStep,
  },
  {
    step: "HALL_REQUESTED_SLOT_BUILDER_STEP",
    get title() { return tr("Requests"); },
    get label() { return tr("Hall Requested Slot Builder Step"); },
    component: HallRequestedSlotBuilderStep,
  },
  {
    step: "HALL_REQUESTED_SLOT_REVIEW_STEP",
    get title() { return tr("Review & save"); },
    get label() { return tr("Hall Requested Slot Review Step"); },
    component: HallRequestedSlotReviewStep,
  },
];
