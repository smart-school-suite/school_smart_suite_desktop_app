import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bulkDeactivateStudent } from "../../services/student";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useBulkDeactivateStudent = (handleClose, resetAll) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkDeactivateStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });

      if (handleClose) {
        handleClose();
      }

      if (resetAll) {
        resetAll();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Deactivated Successfully")}
          description={tr("Student Account Deactivated Successfully")}
        />
      );
    },
  });
};
