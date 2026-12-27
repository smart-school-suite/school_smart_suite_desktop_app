import { useMutation, useQueryClient } from "@tanstack/react-query";
import { activateStudentAccount } from "../../services/activationCode";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useActivateStudentAccount = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateStudentAccount,
    onSuccess: () => {
      toast.custom(
        <ToastSuccess
          title={tr("Account Activated")}
          description={tr("Student Account Activated Successfully")}
        />
      );
      if (handleClose) {
        handleClose();
      }
      queryClient.invalidateQueries({ queryKey: ["activationCodeUsage"] });
      queryClient.invalidateQueries({ queryKey: ["activationCodes"] });
      queryClient.invalidateQueries({
        queryKey: ["studentActivationCodeStatus"],
      });
      queryClient.invalidateQueries({ queryKey: ["studentActivationPreview"] });
      queryClient.invalidateQueries({ queryKey: ["studentSubscriptionDetail"] });
      queryClient.invalidateQueries({ queryKey: ["activationCodeTransaction"] });
      queryClient.invalidateQueries({ queryKey: ["activationCodeTransactions"] });
    },
  });
};
