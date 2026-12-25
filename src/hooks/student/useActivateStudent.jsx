import { useMutation, useQueryClient } from "@tanstack/react-query";
import { activateStudent } from "../../services/student";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useActivateStudent = (studentId, handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => activateStudent(studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["student", studentId] });

      if (handleClose) {
        handleClose();
      }
      toast.custom(
        <ToastSuccess
          title={tr("Activated")}
          description={tr("Student Account Activated Successfully")}
        />
      );
    },
  });
};
