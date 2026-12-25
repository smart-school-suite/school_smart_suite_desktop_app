import CourseRequestedSlotBuilderStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseRequestedSlot/CourseRequestedSlotBuilderStep";
import CourseRequestedSlotDayStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseRequestedSlot/CourseRequestedSlotDayStep";
import CourseRequestedSlotIntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseRequestedSlot/CourseRequestedSlotIntroductionStep";
import CourseRequestedSlotCoursesStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseRequestedSlot/CourseRequestedSlotCoursesStep";
import CourseRequestedSlotReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseRequestedSlot/CourseRequestedSlotReviewStep";
import { tr } from "../../../i18n/T";

export const COURSE_REQUESTED_SLOT_STEP_FLOW = [
  {
    step: "COURSE_REQUESTED_SLOT_INTRODUCTION_STEP",
    get title() { return tr("Overview"); },
    get label() { return tr("Course Requested Slot Introduction Step"); },
    component: CourseRequestedSlotIntroductionStep,
  },
  {
    step: "COURSE_REQUESTED_SLOT_DAYS",
    get title() { return tr("Days"); },
    get label() { return tr("Requested Assigment Days"); },
    component: CourseRequestedSlotDayStep,
  },
  {
    step: "COURSE_REQUESTED_SLOT_COURSES",
    get title() { return tr("Courses"); },
    get label() { return tr("Course Requested Slot Courses"); },
    component: CourseRequestedSlotCoursesStep,
  },
  {
    step: "COURSE_REQUESTED_SLOT_BUILDER_STEP",
    get title() { return tr("Requests"); },
    get label() { return tr("Course Requested Slot Builder Step"); },
    component: CourseRequestedSlotBuilderStep,
  },
  {
    step: "COURSE_REQUESTED_SLOT_REVIEW_STEP",
    get title() { return tr("Review & save"); },
    get label() { return tr("Course Requested Slot Review Step"); },
    component: CourseRequestedSlotReviewStep,
  },
];
