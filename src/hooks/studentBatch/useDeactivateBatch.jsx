import { deactivateStudentBatch } from "../../services/studentBatch";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useDeactivateBatch = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (batchId) => deactivateStudentBatch(batchId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studentBatches"] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Deactivated")}
          description={tr("Student Batch Deactivated Successfully")}
        />
      );
    },
  });
};
