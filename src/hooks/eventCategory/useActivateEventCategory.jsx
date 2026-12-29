import { useMutation, useQueryClient } from "@tanstack/react-query";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import toast from "react-hot-toast";
import { activateEventCategory } from "../../services/eventCategory";
export const useActivateEventCategory = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn:activateEventCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["eventCategories"] });
      queryClient.invalidateQueries({ queryKey: ["eventCategoryDetails"] });
      queryClient.invalidateQueries({ queryKey: ["activeEventCategories"]});
      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Activated Successfully"}
          description={"Event Category Activated Successfully"}
        />
      );
    },
  });
};
