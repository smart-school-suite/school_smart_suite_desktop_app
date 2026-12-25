import { addResitExamGradeScale } from "../../services/resitExam";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useAddResitExamGradeScale = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({resitExamId, gradeScaleCategoryId}) =>
      addResitExamGradeScale(resitExamId, gradeScaleCategoryId),
    onSuccess: (_response, { resitExamId }) => {
      queryClient.invalidateQueries({ queryKey: ["resitExams"] });
      queryClient.invalidateQueries({ queryKey: ["resitExam", resitExamId] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Grade Scale Added"}
          description={"Resit Exam Grade Scale Added Successfully"}
        />,
      );
    },
  });
};
