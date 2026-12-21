import { useDeleteAdditionalFeeTransaction } from "../../hooks/additionalFee/useDeleteAdditionalFeeTransaction";
import FeeTransactionModal from "../Finance/FeeTransactionModal";

function DeleteTransaction({ rowData, handleClose }) {
  const { mutate, isPending } = useDeleteAdditionalFeeTransaction(handleClose);
  return (
    <FeeTransactionModal
      action="delete"
      feeNoun="additional fee"
      balanceSynced={false}
      describe={(transaction) => transaction.category || transaction.title}
      transactions={[rowData]}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) => mutate(rowData?.id, options)}
    />
  );
}
export default DeleteTransaction;
