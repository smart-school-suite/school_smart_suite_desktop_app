import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
import { cancelTransferRequest } from "../../services/studentTransfer";

/** Withdraws a request the branch sent, while it is pending. */
export const useCancelTransferRequest = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, note }) => cancelTransferRequest(requestId, note),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["studentTransfers"] });
      queryClient.invalidateQueries({ queryKey: ["studentTransferEligibility"] });
      queryClient.invalidateQueries({ queryKey: ["studentTransfer", variables.requestId] });
      handleClose?.();
      toast.custom(<ToastSuccess title={tr("Transfer Request Cancelled")} description={tr("The receiving school branch no longer sees it as pending.")} />);
    },
  });
};
