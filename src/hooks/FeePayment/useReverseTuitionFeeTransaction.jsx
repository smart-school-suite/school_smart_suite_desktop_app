import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateTuitionFeeQueries } from "../tuitionFee/tuitionFeeKeys";
import { reverseTuitionFeeTransaction } from "../../services/feePayment";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useReverseTuitionFeeTransaction = (handleClose, transactionId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (transactionId) => reverseTuitionFeeTransaction(transactionId),
    onSuccess: () => {
      invalidateTuitionFeeQueries(queryClient);

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Transaction Reversed"}
          description={"Transaction Reversed Successfully"}
        />
      );
    },
  });
};
