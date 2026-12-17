import { useBulkDeleteRegistrationFeeTransactions } from "../../hooks/registrationFee/useBulkDeleteRegistrationFeeTransactions";
import FeeTransactionModal from "../Finance/FeeTransactionModal";
import { describeRegistrationTransaction, selectedFrom } from "./registrationTransactionRow";

function BulkDeleteRegistrationFeeTransaction({ handleClose, resetAll, bulkData }) {
  const transactions = selectedFrom(bulkData);
  const { mutate, isPending } = useBulkDeleteRegistrationFeeTransactions(handleClose, resetAll ?? bulkData?.resetAll);
  return (
    <FeeTransactionModal
      action="delete"
      feeNoun="registration fee"
      describe={describeRegistrationTransaction}
      transactions={transactions}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) =>
        mutate({ transactionIds: transactions.map((t) => ({ transaction_id: t.id })) }, options)
      }
    />
  );
}
export default BulkDeleteRegistrationFeeTransaction;
