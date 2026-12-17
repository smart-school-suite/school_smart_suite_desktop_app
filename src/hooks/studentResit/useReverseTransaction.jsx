import { invalidateResitPayments } from "./resitFeeKeys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reverseTransaction } from "../../services/studentResit";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import toast from "react-hot-toast";
export const useReverseTransaction = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reverseTransaction,
    onSuccess: (_data, variables) => {
      invalidateResitPayments(queryClient, { removedTransactionIds: [variables] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Transaction Successfull"}
          description={"Transaction Reversed Successfully"}
        />
      );
    },
  });
};
