import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { publishExamResult } from "../../services/examResults";
export const usePublishExamResult = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: publishExamResult,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["result-exam"] });
      queryClient.invalidateQueries({ queryKey: ["exam-publish-details"] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Result Published"}
          description={"The exam results were published."}
        />,
      );
    },
  });
};