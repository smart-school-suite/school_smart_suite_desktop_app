import { invalidateRegistrationFeePayments } from "./registrationFeeKeys";
import { bulkPayRegistrationFee } from "../../services/registrationFee";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useBulkPayRegistrationFees = (handleClose, resetAll) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkPayRegistrationFee,
    onSuccess: (_data, variables) => {
      invalidateRegistrationFeePayments(queryClient, { feeIds: (variables?.registration_fee ?? []).map((row) => row.registration_fee_id) });

      if (handleClose) {
        handleClose();
      }

      if (resetAll) {
        resetAll();
      }

      toast.custom(
        <ToastSuccess
          title={"Transaction Successfull"}
          description={"Registration Fee Paid Successfully"}
        />
      );
    },
  });
};
