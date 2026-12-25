import { ArrowUpFromLine } from "lucide-react";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import ImportWizzard from "../../ModalContent/Import/ImportWizzard";
import {
  setColumnMapping,
  setImportReset,
  setImportSelectedFile,
  setImportStatus,
  setStandardGroupValue,
} from "../../Slices/teacher/teacherSpecialtySlice";
import { teacherSpecialtyImportColDefs } from "../../utils/table/colDefs/teachers/teacherSpecialtyImportColDefs";
import { TEACHER_SPECIALTY_COLUMNS } from "../../utils/teacher/teacherSpecialtyColumns";
import Button from "../../components/Buttons/Button";
import { MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
function TeacherSpecialtyImportTrigger() {
  return (
    <>
      <ModalButton
        action={{ modalContent: ImportWizzard }}
        closeOnOutsideClick={false}
        size={MODAL_SIZE.XL}
        rowData={{
          moduleState: "teacherSpecialty",
          setImportStatus: setImportStatus,
          setImportReset: setImportReset,
          setImportSelectedFile: setImportSelectedFile,
          moduleColumns: TEACHER_SPECIALTY_COLUMNS,
          setColumnMapping: setColumnMapping,
          setStandardGroupValue: setStandardGroupValue,
          moduleInstanceMap: [],
          module: { name: tr("Teacher Specialty") },
          importModuleColDefs: teacherSpecialtyImportColDefs,
        }}
      >
        <Button variant="secondary" iconRight={ArrowUpFromLine}>
          <T>Import</T>
        </Button>
      </ModalButton>
    </>
  );
}
export default TeacherSpecialtyImportTrigger;
