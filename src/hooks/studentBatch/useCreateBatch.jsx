import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createStudentBatch } from "../../services/studentBatch";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";

export const useCreateStudentBatch = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createStudentBatch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studentBatches"] });
      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Batch Created")}
          description={tr("Student Batch Created Successfully")}
        />
      );
    },
  });
};
