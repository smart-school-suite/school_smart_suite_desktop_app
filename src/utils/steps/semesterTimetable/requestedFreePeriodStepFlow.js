import ConfigureFreePeriodsStep from "../../../DrawerContent/SemesterTimetable/Constraints/FreePeriod/RequestedFreePeriod/ConfigureFreePeriodsStep";
import IntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/FreePeriod/RequestedFreePeriod/IntroductionStep";
import ReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/FreePeriod/RequestedFreePeriod/ReviewStep";
import SelectDaysStep from "../../../DrawerContent/SemesterTimetable/Constraints/FreePeriod/RequestedFreePeriod/SelectDaysStep";
import { tr } from "../../../i18n/T";

export const REQUESTED_FREE_PERIOD_STEP_FLOW = [
     {
    step: "REQUESTED_FREE_PERIOD_INTRODUCTION",
    get title() { return tr("Overview"); },
    get label() { return tr("Period Duration Introduction"); },
    component: IntroductionStep,
  },
  {
    step: "SELECT_DAYS_STEP",
    get title() { return tr("Days"); },
    get label() { return tr("Select Days Step"); },
    component: SelectDaysStep,
  },
  {
    step: "CONFIGURE_FREE_PERIOD",
    get title() { return tr("Free periods"); },
    get label() { return tr("Configure Fee Period"); },
    component: ConfigureFreePeriodsStep,
  },
  {
    step: "REVIEW",
    get title() { return tr("Review & save"); },
    get label() { return tr("Requested Free Period Review"); },
    component: ReviewStep,
  }, 
]