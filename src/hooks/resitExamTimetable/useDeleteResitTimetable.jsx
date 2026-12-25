import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteResitTimetable } from "../../services/resitExamTimetable";
import toast from "react-hot-toast";
import ToastDanger from "../../components/Toast/ToastDanger";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useDeleteResitTimetable = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (resitExamId) => deleteResitTimetable(resitExamId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resitExams"] });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Delete Successfull")}
          description={tr("Timetable deleted Successfully")}
        />
      );
    },
    onError: (error) => {
      toast.custom(
        <ToastDanger
          title={error.response.data.errors.title}
          description={error.response.data.errors.description}
        />
      );
    },
  });
};
