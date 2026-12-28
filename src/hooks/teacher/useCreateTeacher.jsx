import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTeacher } from "../../services/teacher";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import toast from "react-hot-toast";
import { tr } from "../../i18n/T";
export const useCreateTeacher = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTeacher,
    onSuccess: (response) => {
      // They already had an account in another branch: it was added to this one.
      const existing = response?.data?.was_existing === true;
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      queryClient.invalidateQueries({ queryKey: ["school-teachers"] });
      toast.custom(
        <ToastSuccess
          title={existing ? tr("Existing Teacher Added") : "Teacher Created Successfully"}
          description={
            existing
              ? tr("This teacher already had an account, so it was added to this branch with the details it has.")
              : "Teacher Has Been Created Successfully"
          }
        />
      );
      if (handleClose) {
        handleClose();
      }
    },
  });
};
