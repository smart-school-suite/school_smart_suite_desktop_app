import { useBulkDeleteResitTransactions } from "../../hooks/studentResit/useBulkDeleteTransactions";
import FeeTransactionModal from "../Finance/FeeTransactionModal";

function BulkDeleteResitFeeTransaction({ handleClose, resetAll, bulkData }) {
  const transactions = bulkData?.selectedTransactions ?? [];
  const { mutate: deleteTransactions, isPending } = useBulkDeleteResitTransactions(
    handleClose,
    resetAll ?? bulkData?.resetAll,
  );
  return (
    <FeeTransactionModal
      feeNoun="resit fee"
      action="delete"
      transactions={transactions}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) =>
        deleteTransactions(
          { transactionIds: transactions.map((t) => ({ transaction_id: t.id })) },
          options,
        )
      }
    />
  );
}
export default BulkDeleteResitFeeTransaction;
