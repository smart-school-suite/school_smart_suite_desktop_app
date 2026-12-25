import SelectSchoolSemester from "../../../DrawerContent/Exam/CreateExam/SelectSchoolSemester";
import SelectExamType from "../../../DrawerContent/Exam/CreateExam/SelectExamType";
import CreateExam from "../../../DrawerContent/Exam/CreateExam/CreateExam";
import { tr } from "../../../i18n/T";

// `requires` lists the createExam state fields that must be selected before a step can render
export const CREATE_EXAM_STEP_FLOW = [
  {
    step: "SELECT_SCHOOL_SEMESTER",
    get label() { return tr("Semester"); },
    component: SelectSchoolSemester,
    requires: [],
  },
  {
    step: "SELECT_EXAM_TYPE",
    get label() { return tr("Exam type"); },
    component: SelectExamType,
    requires: ["schoolSemester"],
  },
  {
    step: "CREATE_EXAM",
    get label() { return tr("Details"); },
    component: CreateExam,
    requires: ["schoolSemester", "examType"],
  },
];
