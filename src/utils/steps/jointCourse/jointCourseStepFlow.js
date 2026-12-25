import SchedulingRequirement from "../../../DrawerContent/JointCourseTimetable/CreateJointCourseSlot/SchedulingRequirement";
import SelectJointCourseHall from "../../../DrawerContent/JointCourseTimetable/CreateJointCourseSlot/SelectJointCourseHall";
import ConfigureJointCourseSlot from "../../../DrawerContent/JointCourseTimetable/CreateJointCourseSlot/ConfigureJointCourseSlot";
import ReviewJointCourseSlot from "../../../DrawerContent/JointCourseTimetable/CreateJointCourseSlot/ReviewJointCourseSlot";
import { tr } from "../../../i18n/T";

export const CREATE_JOINT_COURSE_STEP_FLOW = [
  { step: "SCHEDULING_REQUIREMENT", get label() { return tr("Scheduling requirement"); }, component: SchedulingRequirement },
  { step: "SELECT_HALL", get label() { return tr("Choose a hall"); }, component: SelectJointCourseHall },
  { step: "CONFIGURE_JOINT_COURSE_SLOT", get label() { return tr("Pick the times"); }, component: ConfigureJointCourseSlot },
  { step: "REVIEW_JOINT_COURSE_SLOT", get label() { return tr("Review and save"); }, component: ReviewJointCourseSlot },
];
