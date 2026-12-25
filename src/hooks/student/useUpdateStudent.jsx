import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateStudent } from "../../services/student";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useUpdateStudent = (handleClose, studentId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, updateData }) =>
      updateStudent(studentId, updateData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["student", studentId] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Update Successfull")}
          description={tr("Student Profile Updated Successfully")}
        />
      );
    },
  });
};
