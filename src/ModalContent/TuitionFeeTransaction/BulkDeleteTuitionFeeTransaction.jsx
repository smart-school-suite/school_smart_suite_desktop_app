import { useBulkDeleteTuitionFeeTransactions } from "../../hooks/FeePayment/useBulkDeleteTuitionFeeTransactions";
import FeeTransactionModal from "../Finance/FeeTransactionModal";
import { selectedFrom } from "../RegistrationFees/registrationTransactionRow";

function BulkDeleteTuitionFeeTransaction({ handleClose, bulkData, resetAll }) {
  const transactions = selectedFrom(bulkData);
  const { mutate, isPending } = useBulkDeleteTuitionFeeTransactions(handleClose, resetAll ?? bulkData?.resetAll);
  return (
    <FeeTransactionModal
      action="delete"
      feeNoun="tuition fee"
      balanceSynced={false}
      transactions={transactions}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) =>
        mutate({ transactionIds: transactions.map((t) => ({ transaction_id: t.id })) }, options)
      }
    />
  );
}
export default BulkDeleteTuitionFeeTransaction;
