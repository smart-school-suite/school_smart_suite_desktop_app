import { bulkDeleteSchoolExpenses } from "../../services/schoolExpenses";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { invalidateSchoolExpenseQueries } from "./schoolExpenseKeys";
export const useBulkDeleteSchoolExpenses = (handleClose, resetAll) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkDeleteSchoolExpenses,
    onSuccess: (_data, variables) => {
      const expenseIds = (variables?.expenseIds ?? []).map((item) => item.expense_id);
      invalidateSchoolExpenseQueries(queryClient, { expenseIds });
      if (resetAll) {
        resetAll();
      }
      if (handleClose) {
        handleClose();
      }
      const count = expenseIds.length;
      toast.custom(
        <ToastSuccess
          title={"Expenses Deleted"}
          description={`${count} ${count === 1 ? "expense was" : "expenses were"} deleted successfully`}
        />
      );
    },
  });
};
