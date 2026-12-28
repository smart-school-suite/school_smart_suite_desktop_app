import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
import { transferTeacher } from "../../services/teacher";

export const useTransferTeacher = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: transferTeacher,
    onSuccess: (response, { teacherId }) => {
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      queryClient.invalidateQueries({ queryKey: ["school-teachers"] });
      queryClient.removeQueries({ queryKey: ["teacher", teacherId] });
      queryClient.removeQueries({ queryKey: ["teacher-branches", teacherId] });
      toast.custom(
        <ToastSuccess
          title={tr("Teacher Transferred")}
          description={tr("{{name}} now works in {{branch}}.", {
            name: response?.data?.teacher?.name,
            branch: response?.data?.to?.name,
          })}
        />,
      );
      handleClose?.();
    },
  });
};
