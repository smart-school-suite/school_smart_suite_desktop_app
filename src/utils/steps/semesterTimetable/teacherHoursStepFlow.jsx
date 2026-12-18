import HoursDefaultStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherHours/HoursDefaultStep";
import HoursIntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherHours/HoursIntroductionStep";
import HoursReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherHours/HoursReviewStep";
import HoursTeachersStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherHours/HoursTeachersStep";
import { TEACHER_HOURS } from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherHours/teacherHours";

/** The same four steps for daily and weekly hours, each told which limit it edits. */
const withConfig = (Step, config) => {
  const Bound = (props) => <Step config={config} {...props} />;
  Bound.displayName = `${Step.name}(${config.key})`;
  return Bound;
};

const flowFor = (config) => [
  { step: "HOURS_INTRODUCTION", title: "Overview", label: "Overview", component: withConfig(HoursIntroductionStep, config) },
  { step: "HOURS_DEFAULT", title: "Maximum", label: "Maximum", component: withConfig(HoursDefaultStep, config) },
  { step: "HOURS_TEACHERS", title: "Teachers", label: "Teachers", component: withConfig(HoursTeachersStep, config) },
  { step: "REVIEW", title: "Review & save", label: "Review", component: withConfig(HoursReviewStep, config) },
];

export const TEACHER_WEEKLY_HOURS_STEP_FLOW = flowFor(TEACHER_HOURS.teacher_weekly_hours);
export const TEACHER_DAILY_HOURS_STEP_FLOW = flowFor(TEACHER_HOURS.teacher_daily_hours);
