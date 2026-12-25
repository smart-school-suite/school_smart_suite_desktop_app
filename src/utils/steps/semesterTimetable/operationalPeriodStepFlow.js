import ConfigureExceptionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/OperationalPeriod/ConfigureExceptionStep";
import DefaultHoursStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/OperationalPeriod/DefaultHoursStep";
import ExceptionDaysStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/OperationalPeriod/ExceptionDaysStep";
import FinalReviewStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/OperationalPeriod/FinalReviewStep";
import IntroductionStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/OperationalPeriod/IntroductionStep";
import OperatingDaysStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/OperationalPeriod/OperatingDaysStep";
import ReviewScheduleStep from "../../../DrawerContent/SemesterTimetable/Constraints/Schedule/OperationalPeriod/ReviewScheduleStep";
import { tr } from "../../../i18n/T";

export const OPERATIONAL_PERIOD_STEP_FLOW = [
  {
    step: "OPERATIONAL_PERIOD_INTRODUCATION",
    get title() { return tr("Overview"); },
    get label() { return tr("Operational Period Introduction"); },
    component: IntroductionStep,
  },
  {
    step: "DEFAULT_OPERATIONAL_PERIOD",
    get title() { return tr("Operating hours"); },
    get label() { return tr("Operational Period Default"); },
    component: DefaultHoursStep,
  },
  {
    step: "OPERATIONAL_DAYS",
    get title() { return tr("Operating days"); },
    get label() { return tr("Operational Days"); },
    component: OperatingDaysStep,
  },
  {
    step: "OPERATIONAL_PERIOD_REVIEW",
    get title() { return tr("Weekly schedule"); },
    get label() { return tr("Operational Period Review"); },
    component: ReviewScheduleStep,
  },
  {
    step: "OPERATIONAL_PERIOD_EXCEPTION",
    get title() { return tr("Exception days"); },
    get label() { return tr("Operational Period Exception"); },
    component: ExceptionDaysStep,
  },
  {
    step: "OPERATIONAL_PERIOD_CONFIGURE_EXCEPTION",
    get title() { return tr("Exception hours"); },
    get label() { return tr("Operational Period Configure Exception"); },
    component: ConfigureExceptionStep,
  },
  {
    step: "OPERATIONAL_PERIOD_REVIEW_STEP",
    get title() { return tr("Review & save"); },
    get label() { return tr("Operational Period Review Step"); },
    component: FinalReviewStep,
  },
];
