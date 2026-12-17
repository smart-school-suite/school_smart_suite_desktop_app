import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { createStudent } from "../../services/student";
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
          title={"Student Created"}
          description={"Student Created Successfully"}
        />
      );
    },
  });
};
