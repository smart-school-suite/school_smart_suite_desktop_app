import { invalidateRegistrationFeePayments } from "./registrationFeeKeys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { payRegistrationFees } from "../../services/registrationFee";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const usePayRegistrationFee = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: payRegistrationFees,
    onSuccess: (_data, variables) => {
      invalidateRegistrationFeePayments(queryClient, { feeIds: [variables?.registration_fee_id] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Payment Successfull"}
          description={"Payment Successfully Completed"}
        />
      );
    },
  });
};
