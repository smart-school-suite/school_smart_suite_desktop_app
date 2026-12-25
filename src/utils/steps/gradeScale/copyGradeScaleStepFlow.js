import SelectScale from "../../../DrawerContent/GradeScale/CopyScale/SelectScale";
import ReviewScale from "../../../DrawerContent/GradeScale/CopyScale/ReviewScale";
import { tr } from "../../../i18n/T";

export const COPY_GRADE_SCALE_STEP_FLOW = [
  { step: "SELECT_SCALE", get label() { return tr("Choose source"); }, component: SelectScale },
  {
    step: "REVIEW_SCALE",
    get label() { return tr("Review and copy"); },
    component: ReviewScale,
    ready: (state) => Boolean(state?.copyGrade?.sourceScale?.id),
  },
];
