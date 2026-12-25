import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createParent } from "../../services/parent";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useCreateParent = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createParent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["parents"] });
      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Parent Created")}
          description={tr("Parent Created Successfully")}
        />
      );
    },
  });
};
