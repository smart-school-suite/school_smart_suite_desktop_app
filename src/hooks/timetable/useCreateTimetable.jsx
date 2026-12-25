import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTimetable } from "../../services/timetable";
import toast from "react-hot-toast";
import ToastWarning from "../../components/Toast/ToastWarning";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import ToastDanger from "../../components/Toast/ToastDanger";
import { tr } from "../../i18n/T";
export const useCreateTimetable = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTimetable,
    onSuccess: (schoolSemesterId) => {
      queryClient.invalidateQueries({ queryKey: ["schoolSemesters"] });
      queryClient.removeQueries({
        queryKey: ["schoolSemester", schoolSemesterId],
      });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={tr("Timetable Created Successfully")}
          description={tr("Your timetable has been created successfully.")}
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
