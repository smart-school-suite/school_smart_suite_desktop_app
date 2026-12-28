import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteTeacher } from "../../services/teacher";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useDeleteTeacher = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTeacher,
    onSuccess: (_response, deletedTeacherId) => {
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      queryClient.removeQueries({ queryKey: ["teacher", deletedTeacherId] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Teacher Removed")}
          description={tr("The teacher no longer works in this branch.")}
        />
      );
    },
  });
};
