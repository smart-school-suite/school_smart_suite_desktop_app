import ConfigureDailySlots from "../../../DrawerContent/JointCourseTimetable/ConfigureSlots/steps/ConfigureDailySlots";
import ConfigureTimetableSlots from "../../../DrawerContent/JointCourseTimetable/ConfigureSlots/steps/ConfigureTimetableSlots";
import ReviewTimetableSlots from "../../../DrawerContent/JointCourseTimetable/ConfigureSlots/steps/ReviewTimetableSlots";
import SelectTeachingDays from "../../../DrawerContent/JointCourseTimetable/ConfigureSlots/steps/SelectTeachingDays";
import { JOINT_COURSE_SLOT_STEPS } from "./jointCourseSlotSteps";
import { tr } from "../../../i18n/T";

export const JOINT_COURSE_SLOT_STEP_FLOW = [
  {
    step: JOINT_COURSE_SLOT_STEPS.SELECT_TEACHING_DAYS,
    get label() { return tr("Teaching days"); },
    component: SelectTeachingDays,
  },
  {
    step: JOINT_COURSE_SLOT_STEPS.CONFIGURE_DAILY_SLOTS,
    get label() { return tr("Slots per day"); },
    component: ConfigureDailySlots,
  },
  {
    step: JOINT_COURSE_SLOT_STEPS.CONFIGURE_TIMETABLE_SLOTS,
    get label() { return tr("Times and halls"); },
    component: ConfigureTimetableSlots,
  },
  {
    step: JOINT_COURSE_SLOT_STEPS.REVIEW_TIMETABLE_SLOTS,
    get label() { return tr("Review and save"); },
    component: ReviewTimetableSlots,
  },
];
