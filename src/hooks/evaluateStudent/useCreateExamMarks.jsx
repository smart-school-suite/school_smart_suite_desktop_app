import { createExamMark } from "../../services/evaluateStudent";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import toast from "react-hot-toast";
import { resetExamScoreState } from "../../Slices/examEvaluation/examEvaluationSlice";
import { useDispatch } from "react-redux";
export const useCreateExamMarks = (handleClose) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: createExamMark,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["examCandidates"] });
      queryClient.invalidateQueries({ queryKey: ["student-resits"]});
      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Marks Submitted"}
          description={"Marks Submitted Successfully"}
        />
      );
      dispatch(resetExamScoreState());
    },
  });
};
