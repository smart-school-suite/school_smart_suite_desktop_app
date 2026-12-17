import { useBulkReverserResitTransactions } from "../../hooks/studentResit/useBulkReverseTransactions";
import ResitTransactionModal from "./ResitTransactionModal";

function BulkReverseResitFeeTransaction({ handleClose, resetAll, bulkData }) {
  const transactions = bulkData?.selectedTransactions ?? [];
  const { mutate: reverseTransactions, isPending } = useBulkReverserResitTransactions(
    handleClose,
    resetAll ?? bulkData?.resetAll,
  );
  return (
    <ResitTransactionModal
      action="reverse"
      transactions={transactions}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) =>
        reverseTransactions(
          { transactionIds: transactions.map((t) => ({ transaction_id: t.id })) },
          options,
        )
      }
    />
  );
}
export default BulkReverseResitFeeTransaction;
