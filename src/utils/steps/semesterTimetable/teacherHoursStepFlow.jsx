import HoursDefaultStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherHours/HoursDefaultStep";
import HoursIntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherHours/HoursIntroductionStep";
import HoursReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherHours/HoursReviewStep";
import HoursTeachersStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherHours/HoursTeachersStep";
import { TEACHER_HOURS } from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherHours/teacherHours";
import { tr } from "../../../i18n/T";

/** The same four steps for daily and weekly hours, each told which limit it edits. */
const withConfig = (Step, config) => {
  const Bound = (props) => <Step config={config} {...props} />;
  Bound.displayName = `${Step.name}(${config.key})`;
  return Bound;
};

const flowFor = (config) => [
  { step: "HOURS_INTRODUCTION", title: tr("Overview"), label: tr("Overview"), component: withConfig(HoursIntroductionStep, config) },
  { step: "HOURS_DEFAULT", title: tr("Maximum"), label: tr("Maximum"), component: withConfig(HoursDefaultStep, config) },
  { step: "HOURS_TEACHERS", title: tr("Teachers"), label: tr("Teachers"), component: withConfig(HoursTeachersStep, config) },
  { step: "REVIEW", title: tr("Review & save"), label: tr("Review"), component: withConfig(HoursReviewStep, config) },
];

export const TEACHER_WEEKLY_HOURS_STEP_FLOW = flowFor(TEACHER_HOURS.teacher_weekly_hours);
export const TEACHER_DAILY_HOURS_STEP_FLOW = flowFor(TEACHER_HOURS.teacher_daily_hours);
