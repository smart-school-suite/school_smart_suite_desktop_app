import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { createStudent } from "../../services/student";
import { tr } from "../../i18n/T";
export const useCreateStudent = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["studentCreationOptions"] });
      queryClient.invalidateQueries({ queryKey: ["studentActivationCodeStatus"] });
      queryClient.invalidateQueries({ queryKey: ["registrationFees"] });
      queryClient.invalidateQueries({ queryKey: ["tuitionFees"] });
      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Student Created")}
          description={tr("Student Created Successfully")}
        />
      );
    },
  });
};
