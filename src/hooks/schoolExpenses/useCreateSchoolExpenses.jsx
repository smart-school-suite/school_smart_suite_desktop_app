import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createExpense } from "../../services/schoolExpenses";
import toast from "react-hot-toast";
import { invalidateSchoolExpenseQueries } from "./schoolExpenseKeys";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useCreateSchoolExpense = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createExpense,
    onSuccess: () => {
      invalidateSchoolExpenseQueries(queryClient);

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Expense Created"}
          description={"School Expense Created Successfully"}
        />
      );
    },
  });
};
