import { useBulkDeleteAdditionalFeeTransaction } from "../../hooks/additionalFee/useBulkDeleteAdditionalFeeTransaction";
import FeeTransactionModal from "../Finance/FeeTransactionModal";
import { selectedFrom } from "../RegistrationFees/registrationTransactionRow";

function BulkDeleteAdditionalFeeTransaction({ handleClose, resetAll, bulkData }) {
  const transactions = selectedFrom(bulkData);
  const { mutate, isPending } = useBulkDeleteAdditionalFeeTransaction(handleClose, resetAll ?? bulkData?.resetAll);
  return (
    <FeeTransactionModal
      action="delete"
      feeNoun="additional fee"
      balanceSynced={false}
      describe={(transaction) => transaction.category || transaction.title}
      transactions={transactions}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) =>
        mutate({ transactionIds: transactions.map((t) => ({ transaction_id: t.id })) }, options)
      }
    />
  );
}
export default BulkDeleteAdditionalFeeTransaction;
