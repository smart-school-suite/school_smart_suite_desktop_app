import SelectGradeScale from "../../../DrawerContent/Exam/ConfigureGradeScale/SelectGradeScale";
import ReviewGradeScale from "../../../DrawerContent/Exam/ConfigureGradeScale/ReviewGradeScale";
import { tr } from "../../../i18n/T";
export const CONFIGURE_GRADE_SCALE_STEP_FLOW = [
  {
    step: "SELECT_GRADE_SCALE",
    get lable() { return tr("Select Grade Scale"); },
    component: SelectGradeScale,
  },
  {
    step: "REVIEW_GRADE_SCALE",
    get label() { return tr("Review Grade Scale"); },
    component: ReviewGradeScale,
  },
];
