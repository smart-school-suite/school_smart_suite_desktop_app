import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTimetableByAvailability } from "../../services/timetable";
import toast from "react-hot-toast";
import ToastWarning from "../../components/Toast/ToastWarning";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import ToastDanger from "../../components/Toast/ToastDanger";
export const useCreateTimetableByPreference = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTimetableByAvailability,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schoolSemesters"] });
      queryClient.removeQueries({
        queryKey: ["schoolSemester", schoolSemesterId],
      });

      if (handleClose) {
        handleClose();
      }

      toast.custom(
        <ToastSuccess
          title={"Timetable Created Successfully"}
          description={"Your timetable has been created successfully."}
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
