import { updateExpense } from "../../services/schoolExpenses";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { invalidateSchoolExpenseQueries } from "./schoolExpenseKeys";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useUpdateExpense = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ expenseId, updateData }) =>
      updateExpense(expenseId, updateData),
    onSuccess: (expenseId) => {
      invalidateSchoolExpenseQueries(queryClient);
      queryClient.removeQueries({ queryKey: ["expense", expenseId] });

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
