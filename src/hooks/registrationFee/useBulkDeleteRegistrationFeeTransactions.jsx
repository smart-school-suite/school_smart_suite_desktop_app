import { invalidateRegistrationFeePayments, bulkTransactionIds } from "./registrationFeeKeys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bulkDeleteRegistrationFeeTransactions } from "../../services/registrationFee";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useBulkDeleteRegistrationFeeTransactions = (
  handleClose,
  resetAll
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkDeleteRegistrationFeeTransactions,
    onSuccess: (_data, variables) => {
      invalidateRegistrationFeePayments(queryClient, { removedTransactionIds: bulkTransactionIds(variables) });

      if (handleClose) {
        handleClose();
      }

      if (resetAll) {
        resetAll();
      }
      toast.custom(
        <ToastSuccess
          title={"Delete Successfull"}
          description={"Registration Fee Deleted Successfully"}
        />
      );
    },
  });
};
