import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { setAdditionalFeeCategoryStatus } from "../../services/additionalFee";
import { invalidateAdditionalFeeCategories } from "./additionalFeeKeys";

/** Activate or deactivate one or many categories: mutate({ categoryIds, status }). */
export const useSetAdditionalFeeCategoryStatus = (handleClose, resetAll) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setAdditionalFeeCategoryStatus,
    onSuccess: (_, { categoryIds, status }) => {
      invalidateAdditionalFeeCategories(queryClient);
      if (handleClose) handleClose();
      if (resetAll) resetAll();
      const count = [].concat(categoryIds ?? []).length;
      const noun = count === 1 ? "Category" : "Categories";
      toast.custom(
        <ToastSuccess
          title={status === "active" ? `${noun} Activated` : `${noun} Deactivated`}
          description={
            status === "active"
              ? `${count === 1 ? "The category" : `${count} categories`} can be used to bill students again.`
              : `${count === 1 ? "The category" : `${count} categories`} can no longer be used to bill students.`
          }
        />,
      );
    },
  });
};
