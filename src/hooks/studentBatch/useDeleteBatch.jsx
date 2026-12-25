import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteStudentBatch } from "../../services/studentBatch";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useDeleteBatch = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteStudentBatch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studentBatches"] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Batch Deleted")}
          description={tr("Batch Deleted Successfully")}
        />,
      );
    },
  });
};
