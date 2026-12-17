import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bulkUpdateSchoolExpenses } from "../../services/schoolExpenses";
import toast from "react-hot-toast";
import { invalidateSchoolExpenseQueries } from "./schoolExpenseKeys";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useBulkUpdateSchoolExpenses = (handleClose, resetAll) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkUpdateSchoolExpenses,
    onSuccess: () => {
      invalidateSchoolExpenseQueries(queryClient);

      if (resetAll) {
        resetAll();
      }
      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Update Successfull"}
          description={"School Expenses Updated Successfully"}
        />
      );
    },
  });
};
