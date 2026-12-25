import CustomDurationDaysStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/PeriodDuration/CustomDurationDaysStep";
import DefaultDurationStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/PeriodDuration/DefaultDurationStep";
import IntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/PeriodDuration/IntroductionStep";
import ReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/PeriodDuration/ReviewStep";
import ReviewWeeklyScheduleStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/PeriodDuration/ReviewWeeklyScheduleStep";
import { tr } from "../../../i18n/T";

export const PERIOD_DURATION_STEP_FLOW = [
  {
    step: "PERIOD_DURATION_INTRODUCTION",
    get title() { return tr("Overview"); },
    get label() { return tr("Period Duration Introduction"); },
    component: IntroductionStep,
  },
  {
    step: "DEFAULT_PERIOD_DURATION",
    get title() { return tr("Default duration"); },
    get label() { return tr("Period Duration Default"); },
    component: DefaultDurationStep,
  },
  {
    step: "REVIEW_WEEKLY_SCHEDULE",
    get title() { return tr("Weekly schedule"); },
    get label() { return tr("Review Weekly Schedule"); },
    component: ReviewWeeklyScheduleStep,
  },
  {
    step: "CUSTOM_DURATION_DAYS",
    get title() { return tr("Custom duration days"); },
    get label() { return tr("Custom Duration Days"); },
    component: CustomDurationDaysStep,
  },
  {
    step: "REVIEW",
    get title() { return tr("Review & save"); },
    get label() { return tr("Duration Review"); },
    component: ReviewStep,
  },
];
