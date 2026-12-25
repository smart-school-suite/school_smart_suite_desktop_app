import { ArrowUpFromLine } from "lucide-react";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import ImportWizzard from "../../ModalContent/Import/ImportWizzard";
import {
  setColumnMapping,
  setImportReset,
  setImportSelectedFile,
  setImportStatus,
  setStandardGroupValue,
} from "../../Slices/teacher/teacherTimePrefSlice";
import { TEACHER_PREF_TIME_SLOT_COLUMNS } from "../../utils/teacher/teacherPrefTimeSlotColumns";
import Button from "../../components/Buttons/Button";
import { MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
function TeacherTimePrefImportTrigger() {
  return (
    <>
      <ModalButton
        action={{ modalContent: ImportWizzard }}
        closeOnOutsideClick={false}
        size={MODAL_SIZE.XL}
        rowData={{
          moduleState: "teacherTimePref",
          setImportStatus: setImportStatus,
          setImportReset: setImportReset,
          setImportSelectedFile: setImportSelectedFile,
          moduleColumns: TEACHER_PREF_TIME_SLOT_COLUMNS,
          setColumnMapping: setColumnMapping,
          setStandardGroupValue: setStandardGroupValue,
          moduleInstanceMap: [],
          module: { name: tr("Teacher Time Preference") },
          importModuleColDefs: [],
        }}
      >
        <Button variant="secondary" iconRight={ArrowUpFromLine}>
          <T>Import</T>
        </Button>
      </ModalButton>
    </>
  );
}
export default TeacherTimePrefImportTrigger;
