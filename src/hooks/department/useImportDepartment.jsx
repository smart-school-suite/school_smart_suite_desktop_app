import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { importDepartment } from "../../services/department";
import { useDispatch } from "react-redux";
import { tr } from "../../i18n/T";

export const useImportDepartment = (handleClose, setImportReset) => {
  const queryClient = useQueryClient();
  const dipatch = useDispatch();
  return useMutation({
    mutationFn: (payload) => importDepartment(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      if (handleClose) handleClose();
      if (setImportReset) {
        dipatch(setImportReset);
      }
      toast.custom(
        <ToastSuccess
          title={tr("Import Initiated")}
          description={tr("Department Importation Initiated Successfully")}
        />,
      );
    },
  });
};
