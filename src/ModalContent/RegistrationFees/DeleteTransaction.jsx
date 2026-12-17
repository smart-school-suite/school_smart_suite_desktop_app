import { useDeleteRegistrationFeeTransaction } from "../../hooks/registrationFee/useDeleteRegistrationFeeTransaction";
import FeeTransactionModal from "../Finance/FeeTransactionModal";
import { describeRegistrationTransaction } from "./registrationTransactionRow";

function DeleteTransaction({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteRegistrationFeeTransaction(handleClose, rowData?.id);
  return (
    <FeeTransactionModal
      action="delete"
      feeNoun="registration fee"
      describe={describeRegistrationTransaction}
      transactions={[rowData]}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) => mutate(rowData?.id, options)}
    />
  );
}
export default DeleteTransaction;
