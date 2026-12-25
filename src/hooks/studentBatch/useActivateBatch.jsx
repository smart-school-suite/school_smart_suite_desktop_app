import { useMutation, useQueryClient } from "@tanstack/react-query";
import { activateStudentBatch } from "../../services/studentBatch";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useActivateBatch = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (batchId) => activateStudentBatch(batchId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studentBatches"] });
      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Activated")}
          description={tr("Student Batch Activated Successfully")}
        />
      );
    },
  });
};
