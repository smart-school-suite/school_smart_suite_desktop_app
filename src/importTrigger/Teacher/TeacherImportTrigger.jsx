import { ArrowUpFromLine } from "lucide-react";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import ImportWizzard from "../../ModalContent/Import/ImportWizzard";
import {
  addRepeatableGroup,
  removeRepeatableGroup,
  setColumnMapping,
  setImportReset,
  setImportSelectedFile,
  setImportStatus,
  setRepeatableGroupValue,
  setStandardGroupValue,
} from "../../Slices/teacher/teacherSlice";
import { teacherInstanceMap } from "../../utils/maps/teacher/teacherInstanceMap";
import { teacherImportColDefs } from "../../utils/table/colDefs/teachers/teacherImportColdefs";
import { TEACHER_COLUMNS } from "../../utils/teacher/teacherColumns";
import Button from "../../components/Buttons/Button";
import { MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
function TeacherImportTrigger() {
  return (
    <>
      <ModalButton
        action={{ modalContent: ImportWizzard }}
        closeOnOutsideClick={false}
        size={MODAL_SIZE.XL}
        rowData={{
          moduleState: "teachers",
          setImportStatus: setImportStatus,
          setImportReset: setImportReset,
          setImportSelectedFile: setImportSelectedFile,
          moduleColumns: TEACHER_COLUMNS,
          setColumnMapping: setColumnMapping,
          setStandardGroupValue: setStandardGroupValue,
          addRepeatableGroup: addRepeatableGroup,
          removeRepeatableGroup: removeRepeatableGroup,
          setRepeatableGroupValue: setRepeatableGroupValue,
          moduleInstanceMap: teacherInstanceMap,
          module: { name: tr("Teacher") },
          importModuleColDefs: teacherImportColDefs,
        }}
      >
        <Button variant="secondary" iconRight={ArrowUpFromLine}>
          <T>Import</T>
        </Button>
      </ModalButton>
    </>
  );
}
export default TeacherImportTrigger;
