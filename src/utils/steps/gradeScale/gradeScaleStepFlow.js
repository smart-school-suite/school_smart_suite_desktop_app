import GradeList from "../../../DrawerContent/GradeScale/CreateGradeScale/GradeList";
import ScaleSetup from "../../../DrawerContent/GradeScale/CreateGradeScale/ScaleSetup";
import GradeEditor from "../../../DrawerContent/GradeScale/CreateGradeScale/GradeEditor";
import { tr } from "../../../i18n/T";

// The grade list needs the category picked in the setup step; the editor
// needs a grade that is still in the draft.
const hasCategory = (state) => Boolean(state?.configContext?.category?.drawerData?.id);
const hasGrade = (state) => {
  const id = state?.configContext?.scale?.letter_grade_id;
  return hasCategory(state) && Boolean(id && state?.draft?.grades?.[id]);
};

const flow = () => [
  { step: "SCALE_SETUP", label: tr("Setup"), component: ScaleSetup },
  { step: "GRADE_LIST", label: tr("Grades"), component: GradeList, ready: hasCategory },
  { step: "GRADE_EDITOR", label: tr("Edit grade"), component: GradeEditor, ready: hasGrade },
];

export const GRADE_SCALE_STEP_FLOW = flow();
