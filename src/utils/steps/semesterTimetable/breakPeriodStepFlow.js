import AdditionalBreaksStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/BreakPeriod/AdditionalBreaksStep";
import CustomBreakDayStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/BreakPeriod/CustomBreakDayStep";
import DefaultBreakStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/BreakPeriod/DefaultBreakStep";
import IntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/BreakPeriod/IntroductionStep";
import NoBreakDayStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/BreakPeriod/NoBreakDayStep";
import ReviewDefaultStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/BreakPeriod/ReviewDefaultStep";
import ReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/BreakPeriod/ReviewStep";
import { tr } from "../../../i18n/T";


export const BREAK_PERIOD_STEP_FLOW = [
  {
    step: "BREAK_PERIOD_INTRODUCTION_STEP",
    get title() { return tr("Overview"); },
    get label() { return tr("Break Period Introduction Step"); },
    component: IntroductionStep,
  },
  {
    step: "BREAK_PERIOD_DEFAULT_BREAK",
    get title() { return tr("Default break"); },
    get label() { return tr("Break Period Default Break"); },
    component: DefaultBreakStep,
  },
  {
    step: "BREAK_PERIOD_REVIEW_DEFAULT",
    get title() { return tr("Weekly coverage"); },
    get label() { return tr("Review Default Break Period"); },
    component: ReviewDefaultStep,
  },
  {
    step: "BREAK_PERIOD_DAYS_WITHOUT_BREAK",
    get title() { return tr("Days without a break"); },
    get label() { return tr("Break Period Days Without Break"); },
    component: NoBreakDayStep,
  },
  {
    step: "BREAK_PERIOD_CUSTOM_BREAK_DAY",
    get title() { return tr("Custom break days"); },
    get label() { return tr("Break Period Custom Break Day"); },
    component: CustomBreakDayStep,
  },
  {
    step: "BREAK_PERIOD_ADDITIONAL_BREAKS",
    get title() { return tr("More breaks"); },
    get label() { return tr("Break Period Additional Breaks"); },
    component: AdditionalBreaksStep,
  },
  {
    step: "BREAK_PERIOD_REVIEW_STEP",
    get title() { return tr("Review & save"); },
    get label() { return tr("Break Period Review Step"); },
    component: ReviewStep,
  },
];