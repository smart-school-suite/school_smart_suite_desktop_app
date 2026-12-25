import CustomLimitDaysStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/DailyClassLimit/CustomLimitDaysStep";
import DefaultLimitsStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/DailyClassLimit/DefaultLimitsStep";
import IntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/DailyClassLimit/IntroductionStep";
import ReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/DailyClassLimit/ReviewStep";
import { tr } from "../../../i18n/T";

export const DAILY_CLASS_LIMIT_STEP_FLOW = [
  { step: "CLASS_LIMIT_INTRODUCTION", get title() { return tr("Overview"); }, get label() { return tr("Overview"); }, component: IntroductionStep },
  { step: "DEFAULT_CLASS_LIMITS", get title() { return tr("Default limits"); }, get label() { return tr("Default limits"); }, component: DefaultLimitsStep },
  { step: "CUSTOM_CLASS_LIMIT_DAYS", get title() { return tr("Different days"); }, get label() { return tr("Different days"); }, component: CustomLimitDaysStep },
  { step: "REVIEW", get title() { return tr("Review & save"); }, get label() { return tr("Review"); }, component: ReviewStep },
];
