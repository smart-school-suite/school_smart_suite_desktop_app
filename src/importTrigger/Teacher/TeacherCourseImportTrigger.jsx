import { ArrowUpFromLine } from "lucide-react";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import ImportWizzard from "../../ModalContent/Import/ImportWizzard";
import {
  setColumnMapping,
  setImportReset,
  setImportSelectedFile,
  setImportStatus,
  setStandardGroupValue,
} from "../../Slices/teacher/teacherCourseSlice";
import { teacherCourseImportColDefs } from "../../utils/table/colDefs/teachers/teacherCourseImportColDefs";
import { TEACHER_COURSE_COLUMNS } from "../../utils/teacher/teacherCourseColumns";
import Button from "../../components/Buttons/Button";
import { MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
function TeacherCourseImportTrigger() {
  return (
    <>
      <ModalButton
        action={{ modalContent: ImportWizzard }}
        closeOnOutsideClick={false}
        size={MODAL_SIZE.XL}
        rowData={{
          moduleState: "teacherCourse",
          setImportStatus: setImportStatus,
          setImportReset: setImportReset,
          setImportSelectedFile: setImportSelectedFile,
          moduleColumns: TEACHER_COURSE_COLUMNS,
          setColumnMapping: setColumnMapping,
          setStandardGroupValue: setStandardGroupValue,
          moduleInstanceMap: [],
          module: { name: tr("Teacher Course") },
          importModuleColDefs: teacherCourseImportColDefs,
        }}
      >
        <Button variant="secondary" iconRight={ArrowUpFromLine}>
          <T>Import</T>
        </Button>
      </ModalButton>
    </>
  );
}
export default TeacherCourseImportTrigger;
