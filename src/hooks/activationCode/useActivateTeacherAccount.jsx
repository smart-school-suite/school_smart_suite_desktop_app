import { useMutation, useQueryClient } from "@tanstack/react-query";
import { activateTeacherAccount } from "../../services/activationCode";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useActivateTeacherAccount = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateTeacherAccount,
    onSuccess: () => {
      toast.custom(
        <ToastSuccess
          title={"Account Activated"}
          description={"Teacher Account Activated Successfully"}
        />
      );
      if (handleClose) {
        handleClose();
      }
      queryClient.invalidateQueries({ queryKey: ["activationCodeUsage"] });
      queryClient.invalidateQueries({ queryKey: ["activationCodes"] });
      queryClient.invalidateQueries({
        queryKey: ["teacherActivationCodeStatus"],
      });
      queryClient.invalidateQueries({ queryKey: ["teacherActivationPreview"] });
      queryClient.invalidateQueries({ queryKey: ["teacherSubscriptionDetail"] });
      queryClient.invalidateQueries({ queryKey: ["activationCodeTransaction"] });
      queryClient.invalidateQueries({ queryKey: ["activationCodeTransactions"] });
    },
  });
};
