import FrequencyCoursesStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseDailyFrequency/FrequencyCoursesStep";
import FrequencyDefaultStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseDailyFrequency/FrequencyDefaultStep";
import FrequencyIntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseDailyFrequency/FrequencyIntroductionStep";
import FrequencyReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Course/CourseDailyFrequency/FrequencyReviewStep";
import { tr } from "../../../i18n/T";

export const COURSE_DAILY_FREQUENCY_STEP_FLOW = [
  { step: "FREQUENCY_INTRODUCTION", get title() { return tr("Overview"); }, get label() { return tr("Overview"); }, component: FrequencyIntroductionStep },
  { step: "FREQUENCY_DEFAULT", get title() { return tr("Maximum"); }, get label() { return tr("Maximum"); }, component: FrequencyDefaultStep },
  { step: "FREQUENCY_COURSES", get title() { return tr("Courses"); }, get label() { return tr("Courses"); }, component: FrequencyCoursesStep },
  { step: "REVIEW", get title() { return tr("Review & save"); }, get label() { return tr("Review"); }, component: FrequencyReviewStep },
];
