import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateParent } from "../../services/parent";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";

export const useUpdateParent = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ parentId, updateData }) =>
      updateParent(parentId, updateData),
    onSuccess: (parentId) => {
      queryClient.invalidateQueries({ queryKey: ["parents"] });
      queryClient.removeQueries({ queryKey: ["parent", parentId] });
      if (handleClose) {
        handleClose();
      }
      toast.custom(
        <ToastSuccess
          title={tr("Update Successfull")}
          description={tr("Parent Updated Successfully")}
        />
      );
    },

  });
};
