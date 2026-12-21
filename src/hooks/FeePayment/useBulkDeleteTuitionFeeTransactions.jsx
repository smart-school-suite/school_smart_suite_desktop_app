import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateTuitionFeeQueries } from "../tuitionFee/tuitionFeeKeys";
import { bulkDeleteTuitionFeeTransactions } from "../../services/feePayment";
import toast from "react-hot-toast";
import ToastDanger from "../../components/Toast/ToastDanger";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useBulkDeleteTuitionFeeTransactions = (handleClose, resetAll) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkDeleteTuitionFeeTransactions,
    onSuccess: () => {
      invalidateTuitionFeeQueries(queryClient);

      if (handleClose) {
        handleClose();
      }

      if (resetAll) {
        resetAll();
      }

      toast.custom(
        <ToastSuccess
          title={"Delete Successfull"}
          description={"Tuition Fee Transactions Deleted Successfully"}
        />
      );
    },
    onError: (error) => {
      toast.custom(
        <ToastDanger
          title={error.response.data.errors.title}
          description={error.response.data.errors.description}
        />
      );
    },
  });
};
