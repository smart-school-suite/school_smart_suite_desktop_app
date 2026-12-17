import { useDeleteResitTransaction } from "../../hooks/studentResit/useDeleteResitTransaction";
import ResitTransactionModal from "./ResitTransactionModal";

function DeleteResitFeeTransaction({ handleClose, rowData }) {
  const { mutate: deleteTransaction, isPending } = useDeleteResitTransaction(handleClose);
  return (
    <ResitTransactionModal
      action="delete"
      transactions={[rowData]}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) => deleteTransaction(rowData?.id, options)}
    />
  );
}
export default DeleteResitFeeTransaction;
