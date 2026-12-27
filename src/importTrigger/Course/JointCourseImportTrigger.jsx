import { ArrowUpFromLine } from "lucide-react";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import ImportWizzard from "../../ModalContent/Import/ImportWizzard";
import { JOINT_COURSE_COLUMNS } from "../../utils/course/jointCourseColumns";
import jointCourseImportColDefs from "../../utils/table/colDefs/course/jointCourseImportColDefs";
import { jointCourseInstanceMap } from "../../utils/maps/course/jointCourseInstanceMap";
import {
  setImportStatus,
  setImportSelectedFile,
  setImportReset,
  setColumnMapping,
  removeRepeatableGroup,
  addRepeatableGroup,
  setRepeatableGroupValue,
  setStandardGroupValue,
} from "../../Slices/academics/jointCourseSlice";
import Button from "../../components/Buttons/Button";
import { MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
function JointCourseImportTrigger() {
  return (
    <>
      <ModalButton
        action={{ modalContent: ImportWizzard }}
        closeOnOutsideClick={false}
        size={MODAL_SIZE.XL}
        rowData={{
          moduleState: "jointCourse",
          setImportStatus: setImportStatus,
          setImportReset: setImportReset,
          setImportSelectedFile: setImportSelectedFile,
          moduleColumns: JOINT_COURSE_COLUMNS,
          setColumnMapping: setColumnMapping,
          setStandardGroupValue: setStandardGroupValue,
          addRepeatableGroup: addRepeatableGroup,
          removeRepeatableGroup: removeRepeatableGroup,
          setRepeatableGroupValue: setRepeatableGroupValue,
          moduleInstanceMap: jointCourseInstanceMap,
          module: { name: tr("Joint Course") },
          importModuleColDefs: jointCourseImportColDefs,
        }}
      >
        <Button variant="secondary" iconRight={ArrowUpFromLine}>
          <T>Import</T>
        </Button>
      </ModalButton>
    </>
  );
}
export default JointCourseImportTrigger;
