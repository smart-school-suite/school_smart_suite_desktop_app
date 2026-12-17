import { useReverseRegistrationFeeTransaction } from "../../hooks/registrationFee/useReverseRegistrationFeeTransaction";
import FeeTransactionModal from "../Finance/FeeTransactionModal";
import { describeRegistrationTransaction } from "./registrationTransactionRow";

function ReverseTransaction({ handleClose, rowData }) {
  const { mutate, isPending } = useReverseRegistrationFeeTransaction(handleClose);
  return (
    <FeeTransactionModal
      action="reverse"
      feeNoun="registration fee"
      describe={describeRegistrationTransaction}
      transactions={[rowData]}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) => mutate(rowData?.id, options)}
    />
  );
}
export default ReverseTransaction;
