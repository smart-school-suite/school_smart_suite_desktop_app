import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
import { rejectTransferRequest } from "../../services/studentTransfer";

/** Declines the request; the sending branch sees the reason. */
export const useRejectTransferRequest = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, note }) => rejectTransferRequest(requestId, note),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["studentTransfers"] });
      queryClient.invalidateQueries({ queryKey: ["studentTransferEligibility"] });
      queryClient.invalidateQueries({ queryKey: ["studentTransfer", variables.requestId] });
      handleClose?.();
      toast.custom(<ToastSuccess title={tr("Transfer Rejected")} description={tr("The sending school branch has been told why.")} />);
    },
  });
};
