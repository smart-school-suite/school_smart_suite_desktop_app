import { invalidateRegistrationFeePayments } from "./registrationFeeKeys";
import { deleteRegistrationFeeTransaction } from "../../services/registrationFee";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { useMutation, useQueryClient } from "@tanstack/react-query";
export const useDeleteRegistrationFeeTransaction = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteRegistrationFeeTransaction,
    onSuccess: (_data, variables) => {
      invalidateRegistrationFeePayments(queryClient, { removedTransactionIds: [variables] });
      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Delete Successful"}
          description={"Registration Fee Transaction Deleted Successfully"}
        />
      );
    },
  });
};
