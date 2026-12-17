import { useDeleteResitTransaction } from "../../hooks/studentResit/useDeleteResitTransaction";
import FeeTransactionModal from "../Finance/FeeTransactionModal";

function DeleteResitFeeTransaction({ handleClose, rowData }) {
  const { mutate: deleteTransaction, isPending } = useDeleteResitTransaction(handleClose);
  return (
    <FeeTransactionModal
      feeNoun="resit fee"
      action="delete"
      transactions={[rowData]}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) => deleteTransaction(rowData?.id, options)}
    />
  );
}
export default DeleteResitFeeTransaction;
