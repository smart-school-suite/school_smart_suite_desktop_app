import { useBulkReverseRegistrationFeeTransactions } from "../../hooks/registrationFee/useBulkReverseRegistrationFeeTransactions";
import FeeTransactionModal from "../Finance/FeeTransactionModal";
import { describeRegistrationTransaction, selectedFrom } from "./registrationTransactionRow";

function BulkReverseRegistrationFeeTransaction({ handleClose, resetAll, bulkData }) {
  const transactions = selectedFrom(bulkData);
  const { mutate, isPending } = useBulkReverseRegistrationFeeTransactions(handleClose, resetAll ?? bulkData?.resetAll);
  return (
    <FeeTransactionModal
      action="reverse"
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
export default BulkReverseRegistrationFeeTransaction;
