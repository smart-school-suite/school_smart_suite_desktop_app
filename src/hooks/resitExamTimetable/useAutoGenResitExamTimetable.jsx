import { useMutation } from "@tanstack/react-query";
import { autoGenResitExamTimetable } from "../../services/resitExamTimetable";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";
export const useAutoGenResitExamTimetable = () => {
  return useMutation({
    mutationFn: autoGenResitExamTimetable,
    onSuccess: () => {
      toast.custom(
        <ToastSuccess
          title={tr("Exam Timetable Generated")}
          description={tr("Exam Timetable Generated Successfully")}
        />
      );
    },
  });
};
