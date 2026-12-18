import FrequencyCoursesStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseDailyFrequency/FrequencyCoursesStep";
import FrequencyDefaultStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseDailyFrequency/FrequencyDefaultStep";
import FrequencyIntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseDailyFrequency/FrequencyIntroductionStep";
import FrequencyReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseDailyFrequency/FrequencyReviewStep";

export const COURSE_DAILY_FREQUENCY_STEP_FLOW = [
  { step: "FREQUENCY_INTRODUCTION", title: "Overview", label: "Overview", component: FrequencyIntroductionStep },
  { step: "FREQUENCY_DEFAULT", title: "Maximum", label: "Maximum", component: FrequencyDefaultStep },
  { step: "FREQUENCY_COURSES", title: "Courses", label: "Courses", component: FrequencyCoursesStep },
  { step: "REVIEW", title: "Review & save", label: "Review", component: FrequencyReviewStep },
];
