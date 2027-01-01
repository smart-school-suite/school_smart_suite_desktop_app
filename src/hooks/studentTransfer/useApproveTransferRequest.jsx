import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
import { approveTransferRequest } from "../../services/studentTransfer";

/** Takes the student in: the transfer is made with the chosen placement. */
export const useApproveTransferRequest = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, placement }) => approveTransferRequest(requestId, placement),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["studentTransfers"] });
      queryClient.invalidateQueries({ queryKey: ["studentTransferEligibility"] });
      queryClient.invalidateQueries({ queryKey: ["studentTransfer", variables.requestId] });
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["studentEnrollments"] });
      handleClose?.();
      toast.custom(<ToastSuccess title={tr("Transfer Approved")} description={tr("The student is now enrolled in your school branch.")} />);
    },
  });
};
