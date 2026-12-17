import { invalidateResitPayments } from "./resitFeeKeys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bulkPayStudentResit } from "../../services/studentResit";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useBulkPayStudentResit = (handleClose, resetAll) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkPayStudentResit,
    onSuccess: (_data, variables) => {
      invalidateResitPayments(queryClient, { resitIds: (variables?.paymentData ?? []).map((row) => row.resit_id) });

      if (handleClose) {
        handleClose();
      }

      if (resetAll) {
        resetAll();
      }

      toast.custom(
        <ToastSuccess
          title={"Transaction Successfull"}
          description={
            "Transaction Completed Successfully, Resit Fee Paid Successfully"
          }
        />
      );
    },
  });
};
