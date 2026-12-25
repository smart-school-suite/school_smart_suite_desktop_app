import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bulkDeleteParents } from "../../services/parent";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useBulkDeleteParents = (resetAll, handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkDeleteParents,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["parents"] });

      if (handleClose) {
        handleClose();
      }

      if (resetAll) {
        resetAll();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Delete Successfull")}
          description={tr("Parent Deleted Successfully")}
        />
      );
    },
  });
};
