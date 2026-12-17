import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markStudentAsDropout } from "../../services/student";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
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
          title={"Student Marked As Dropdout"}
          description={"Student Marked As Dropout Successfully"}
        />
      );
    },
  });
};
