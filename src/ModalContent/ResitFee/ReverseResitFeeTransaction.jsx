import { useReverseTransaction } from "../../hooks/studentResit/useReverseTransaction";
import FeeTransactionModal from "../Finance/FeeTransactionModal";

function ReverseResitFeeTransaction({ handleClose, rowData }) {
  const { mutate: reverseTransaction, isPending } = useReverseTransaction(handleClose);
  return (
    <FeeTransactionModal
      feeNoun="resit fee"
      action="reverse"
      transactions={[rowData]}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) => reverseTransaction(rowData?.id, options)}
    />
  );
}
export default ReverseResitFeeTransaction;
