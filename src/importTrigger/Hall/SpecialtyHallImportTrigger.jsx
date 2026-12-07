import { ArrowUpFromLine } from "lucide-react";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import ImportWizzard from "../../ModalContent/Import/ImportWizzard";
import {
  setColumnMapping,
  setImportReset,
  setImportSelectedFile,
  setImportStatus,
  setStandardGroupValue,
} from "../../Slices/administrator/hallSpecialtySlice";
import { SPECIALTY_HALL_COLUMNS } from "../../utils/hall/specialtyHallColumns";
import { specialtyHallImportColDefs } from "../../utils/table/colDefs/hall/specialtyHallImportColDefs";
import Button from "../../components/Buttons/Button";
function SpecialtyHallImportTrigger() {
  return (
    <ModalButton
      action={{ modalContent: ImportWizzard }}
      closeOnOutsideClick={false}
      size={"xl"}
      rowData={{
        moduleState: "hallSpecialty",
        setImportStatus,
        setImportReset,
        setImportSelectedFile,
        moduleColumns: SPECIALTY_HALL_COLUMNS,
        setColumnMapping,
        setStandardGroupValue,
        moduleInstanceMap: [],
        module: { name: "Specialty Hall" },
        importModuleColDefs: specialtyHallImportColDefs,
      }}
    >
      <Button variant="secondary" iconRight={ArrowUpFromLine}>
        Import
      </Button>
    </ModalButton>
  );
}
export default SpecialtyHallImportTrigger;
