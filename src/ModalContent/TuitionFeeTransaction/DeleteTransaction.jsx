import { useDeleteTuitionFeeTransaction } from "../../hooks/FeePayment/useDeleteTuitionFeeTransaction";
import FeeTransactionModal from "../Finance/FeeTransactionModal";

function DeleteTransaction({ handleClose, rowData }) {
  const { mutate, isPending } = useDeleteTuitionFeeTransaction(handleClose);
  return (
    <FeeTransactionModal
      action="delete"
      feeNoun="tuition fee"
      balanceSynced={false}
      transactions={[rowData]}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) => mutate(rowData?.id, options)}
    />
  );
}
export default DeleteTransaction;
