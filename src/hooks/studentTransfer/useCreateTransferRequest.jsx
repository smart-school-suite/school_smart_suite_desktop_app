import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
import { createTransferRequest } from "../../services/studentTransfer";

/** Sends a request to transfer one of the branch's students. */
export const useCreateTransferRequest = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => createTransferRequest(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studentTransfers"] });
      queryClient.invalidateQueries({ queryKey: ["studentTransferEligibility"] });
      handleClose?.();
      toast.custom(<ToastSuccess title={tr("Transfer Requested")} description={tr("The receiving school branch has been asked to review the request.")} />);
    },
  });
};
