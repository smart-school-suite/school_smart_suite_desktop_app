import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createResitTimetable } from "../../services/resitExamTimetable";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useCreateResitTimetable = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ resitExamId, createData }) =>
      createResitTimetable({ resitExamId, createData }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resitExams"] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Timetable Created")}
          description={tr("Timetable Created Successfully")}
        />
      );
    },
  });
};
