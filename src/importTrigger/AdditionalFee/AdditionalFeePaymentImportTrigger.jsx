import { ArrowUpFromLine } from "lucide-react";
import { ModalButton } from "../../components/DataTableComponents/ActionComponent";
import ImportWizzard from "../../ModalContent/Import/ImportWizzard";
import { ADDITIONAL_FEE_PAYMENT_COLUMNS } from "../../utils/additionalFee/additionalFeeColumns";
import Button from "../../components/Buttons/Button";
import { MODAL_SIZE } from "@/constants/ui";
function AdditionalFeePaymentImportTrigger() {
  return (
    <ModalButton
      action={{ modalContent: ImportWizzard }}
      closeOnOutsideClick={false}
      size={MODAL_SIZE.XL}
      rowData={{
        moduleState: "additionalFeePayment",
        moduleColumns: ADDITIONAL_FEE_PAYMENT_COLUMNS,
        module: { name: "Additional Fee Payments" },
      }}
    >
      <Button variant="secondary" iconRight={ArrowUpFromLine}>
        Import
      </Button>
    </ModalButton>
  );
}
export default AdditionalFeePaymentImportTrigger;
