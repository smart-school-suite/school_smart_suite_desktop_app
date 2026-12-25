import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteParent } from "../../services/parent";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useDeleteParent = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteParent,
    onSuccess: (parentId) => {
      queryClient.invalidateQueries({ queryKey: ["parents"] });
      queryClient.removeQueries({ queryKey: ["parent", parentId] });

      if (handleClose) {
        handleClose();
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
