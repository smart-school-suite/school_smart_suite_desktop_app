import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reinstateDropOutStudent } from "../../services/student";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useReinstateDropOutStudent = (handleClose, studentId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (studentId) => reinstateDropOutStudent(studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["studentDropout"] });
      queryClient.invalidateQueries({ queryKey: ["student", studentId] });
      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Student Reinstated")}
          description={tr("Student Reinstated Successfully")}
        />
      );
    },
  });
};
