import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteExpense } from "../../services/schoolExpenses";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { invalidateSchoolExpenseQueries } from "./schoolExpenseKeys";
export const useDeleteSchoolExpense = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteExpense,
    onSuccess: (_data, expenseId) => {
      invalidateSchoolExpenseQueries(queryClient, { expenseIds: [expenseId] });
      if (handleClose) {
        handleClose();
      }
      toast.custom(
        <ToastSuccess
          title={"Expense Deleted"}
          description={"The expense was deleted successfully"}
        />
      );
    },
  });
};
