import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateStudentBatch } from "../../services/studentBatch";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useUpdateBatch = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ batchId, updateData }) =>
      updateStudentBatch(batchId, updateData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studentBatches"] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Batch Updated")}
          description={tr("Student Batch Updated Successfully")}
        />
      );
    },
  });
};
