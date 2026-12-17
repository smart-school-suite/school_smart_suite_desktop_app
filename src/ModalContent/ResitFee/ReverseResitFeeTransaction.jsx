import { useReverseTransaction } from "../../hooks/studentResit/useReverseTransaction";
import ResitTransactionModal from "./ResitTransactionModal";

function ReverseResitFeeTransaction({ handleClose, rowData }) {
  const { mutate: reverseTransaction, isPending } = useReverseTransaction(handleClose);
  return (
    <ResitTransactionModal
      action="reverse"
      transactions={[rowData]}
      isPending={isPending}
      handleClose={handleClose}
      onConfirm={(options) => reverseTransaction(rowData?.id, options)}
    />
  );
}
export default ReverseResitFeeTransaction;
