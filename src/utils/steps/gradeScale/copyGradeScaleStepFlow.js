import SelectScale from "../../../DrawerContent/GradeScale/CopyScale/SelectScale";
import ReviewScale from "../../../DrawerContent/GradeScale/CopyScale/ReviewScale";

export const COPY_GRADE_SCALE_STEP_FLOW = [
  { step: "SELECT_SCALE", label: "Choose source", component: SelectScale },
  {
    step: "REVIEW_SCALE",
    label: "Review and copy",
    component: ReviewScale,
    ready: (state) => Boolean(state?.copyGrade?.sourceScale?.id),
  },
];
