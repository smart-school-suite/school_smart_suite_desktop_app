import WeeklyHoursDefaultStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherWeeklyHours/WeeklyHoursDefaultStep";
import WeeklyHoursIntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherWeeklyHours/WeeklyHoursIntroductionStep";
import WeeklyHoursReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherWeeklyHours/WeeklyHoursReviewStep";
import WeeklyHoursTeachersStep from "../../../DrawerContent/SemesterTimetable/Constraints/Teacher/TeacherWeeklyHours/WeeklyHoursTeachersStep";

export const TEACHER_WEEKLY_HOURS_STEP_FLOW = [
  { step: "WEEKLY_HOURS_INTRODUCTION", title: "Overview", label: "Overview", component: WeeklyHoursIntroductionStep },
  { step: "WEEKLY_HOURS_DEFAULT", title: "Maximum", label: "Maximum", component: WeeklyHoursDefaultStep },
  { step: "WEEKLY_HOURS_TEACHERS", title: "Teachers", label: "Teachers", component: WeeklyHoursTeachersStep },
  { step: "REVIEW", title: "Review & save", label: "Review", component: WeeklyHoursReviewStep },
];
