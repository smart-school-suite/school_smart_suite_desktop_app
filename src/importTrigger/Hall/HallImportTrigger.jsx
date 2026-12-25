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
} from "../../Slices/administrator/hallSlice";
import { HALL_COLUMNS } from "../../utils/hall/hallColumns";
import { hallImportColDefs } from "../../utils/table/colDefs/hall/hallImportColDefs";
import Button from "../../components/Buttons/Button";
import { MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
function HallImportTrigger() {
  return (
    <ModalButton
      action={{ modalContent: ImportWizzard }}
      closeOnOutsideClick={false}
      size={MODAL_SIZE.XL}
      rowData={{
        moduleState: "hall",
        setImportStatus,
        setImportReset,
        setImportSelectedFile,
        moduleColumns: HALL_COLUMNS,
        setColumnMapping,
        setStandardGroupValue,
        addRepeatableGroup,
        removeRepeatableGroup,
        setRepeatableGroupValue,
        moduleInstanceMap: [],
        module: { name: tr("Hall") },
        importModuleColDefs: hallImportColDefs,
      }}
    >
      <Button variant="secondary" iconRight={ArrowUpFromLine}>
        <T>Import</T>
      </Button>
    </ModalButton>
  );
}
export default HallImportTrigger;
