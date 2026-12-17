import { useBulkDeleteResitTransactions } from "../../hooks/studentResit/useBulkDeleteTransactions";
import ResitTransactionModal from "./ResitTransactionModal";

function BulkDeleteResitFeeTransaction({ handleClose, resetAll, bulkData }) {
  const transactions = bulkData?.selectedTransactions ?? [];
  const { mutate: deleteTransactions, isPending } = useBulkDeleteResitTransactions(
    handleClose,
    resetAll ?? bulkData?.resetAll,
  );
  return (
    <ResitTransactionModal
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
