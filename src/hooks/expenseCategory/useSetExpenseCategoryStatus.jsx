import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { setExpenseCategoryStatus } from "../../services/expensesCategory";

/** Activate or deactivate one or many categories: mutate({ categoryIds, status }). */
export const useSetExpenseCategoryStatus = (handleClose, resetAll) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setExpenseCategoryStatus,
    onSuccess: (_, { categoryIds, status }) => {
      queryClient.invalidateQueries({ queryKey: ["expensesCategories"] });
      // The expense list shows each expense's category status.
      queryClient.invalidateQueries({ queryKey: ["schoolExpenses"] });
      if (handleClose) handleClose();
      if (resetAll) resetAll();
      const count = [].concat(categoryIds ?? []).length;
      const noun = count === 1 ? "Category" : "Categories";
      const subject = count === 1 ? "The category" : `${count} categories`;
      toast.custom(
        <ToastSuccess
          title={status === "active" ? `${noun} Activated` : `${noun} Deactivated`}
          description={
            status === "active"
              ? `${subject} can be used for new expenses again.`
              : `${subject} can no longer be used for new expenses.`
          }
        />,
      );
    },
  });
};
