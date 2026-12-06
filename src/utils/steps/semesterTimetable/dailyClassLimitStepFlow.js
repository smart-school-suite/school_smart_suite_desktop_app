import CustomLimitDaysStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/DailyClassLimit/CustomLimitDaysStep";
import DefaultLimitsStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/DailyClassLimit/DefaultLimitsStep";
import IntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/DailyClassLimit/IntroductionStep";
import ReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/DailyClassLimit/ReviewStep";

export const DAILY_CLASS_LIMIT_STEP_FLOW = [
  { step: "CLASS_LIMIT_INTRODUCTION", title: "Overview", label: "Overview", component: IntroductionStep },
  { step: "DEFAULT_CLASS_LIMITS", title: "Default limits", label: "Default limits", component: DefaultLimitsStep },
  { step: "CUSTOM_CLASS_LIMIT_DAYS", title: "Different days", label: "Different days", component: CustomLimitDaysStep },
  { step: "REVIEW", title: "Review & save", label: "Review", component: ReviewStep },
];
