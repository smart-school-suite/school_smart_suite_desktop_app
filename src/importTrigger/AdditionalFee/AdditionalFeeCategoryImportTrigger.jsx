import { ArrowUpFromLine } from "lucide-react";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import ImportWizzard from "../../ModalContent/Import/ImportWizzard";
import { ADDITIONAL_FEE_CATEGORY_COLUMNS } from "../../utils/additionalFee/additionalFeeColumns";
import Button from "../../components/Buttons/Button";
import { MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
function AdditionalFeeCategoryImportTrigger() {
  return (
    <ModalButton
      action={{ modalContent: ImportWizzard }}
      closeOnOutsideClick={false}
      size={MODAL_SIZE.XL}
      rowData={{
        moduleState: "additionalFeeCategory",
        moduleColumns: ADDITIONAL_FEE_CATEGORY_COLUMNS,
        module: { name: tr("Additional Fee Categories") },
      }}
    >
      <Button variant="secondary" iconRight={ArrowUpFromLine}>
        <T>Import</T>
      </Button>
    </ModalButton>
  );
}
export default AdditionalFeeCategoryImportTrigger;
