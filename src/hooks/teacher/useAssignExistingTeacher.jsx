import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
import { assignExistingTeacher } from "../../services/teacher";

export const useAssignExistingTeacher = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: assignExistingTeacher,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      queryClient.invalidateQueries({ queryKey: ["school-teachers"] });
      queryClient.invalidateQueries({ queryKey: ["teacher-branches"] });
      toast.custom(
        <ToastSuccess
          title={tr("Teacher Added")}
          description={tr("The teacher now works in this branch too.")}
        />,
      );
      handleClose?.();
    },
  });
};
