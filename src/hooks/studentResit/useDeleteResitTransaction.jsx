import { invalidateResitPayments } from "./resitFeeKeys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteResitTransaction } from "../../services/studentResit";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useDeleteResitTransaction = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteResitTransaction,
    onSuccess: (_data, variables) => {
      invalidateResitPayments(queryClient, { removedTransactionIds: [variables] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Delete Successfull"}
          description={"Resit Fee Transaction Deleted Successfully"}
        />
      );
    },
  });
};
