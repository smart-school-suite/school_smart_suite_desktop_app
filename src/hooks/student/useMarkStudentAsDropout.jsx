import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markStudentAsDropout } from "../../services/student";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useMarkStudentAsDropout = (handleClose, studentId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId: id, reason } = {}) =>
      markStudentAsDropout(id ?? studentId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["studentDropout"] });
      queryClient.invalidateQueries({ queryKey: ["student", studentId] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Student Marked As Dropdout")}
          description={tr("Student Marked As Dropout Successfully")}
        />
      );
    },
  });
};
