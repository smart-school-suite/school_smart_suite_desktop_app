import { ArrowUpFromLine } from "lucide-react";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import ImportWizzard from "../../ModalContent/Import/ImportWizzard";
import { ADDITIONAL_FEE_COLUMNS } from "../../utils/additionalFee/additionalFeeColumns";
import Button from "../../components/Buttons/Button";
import { MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
function AdditionalFeeImportTrigger() {
  return (
    <ModalButton
      action={{ modalContent: ImportWizzard }}
      closeOnOutsideClick={false}
      size={MODAL_SIZE.XL}
      rowData={{
        moduleState: "additionalFee",
        moduleColumns: ADDITIONAL_FEE_COLUMNS,
        module: { name: tr("Additional Fees") },
      }}
    >
      <Button variant="secondary" iconRight={ArrowUpFromLine}>
        <T>Import</T>
      </Button>
    </ModalButton>
  );
}
export default AdditionalFeeImportTrigger;
