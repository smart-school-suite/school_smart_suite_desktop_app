import { invalidateRegistrationFeePayments } from "./registrationFeeKeys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reverseRegistrationFeeTransaction } from "../../services/registrationFee";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useReverseRegistrationFeeTransaction = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (transactionId) =>
      reverseRegistrationFeeTransaction(transactionId),
    onSuccess: (_data, variables) => {
      invalidateRegistrationFeePayments(queryClient, { removedTransactionIds: [variables] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Reversal Successfull"}
          description={"Transaction Reversal Was Successfully Completed"}
        />
      );
    },
  });
};
