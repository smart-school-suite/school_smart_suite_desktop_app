import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteTimetableEntry } from "../../services/timetable";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import ToastWarning from "../../components/Toast/ToastWarning";
import ToastDanger from "../../components/Toast/ToastDanger";
import { tr } from "../../i18n/T";
export const useDeleteTimetableEntry = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTimetableEntry,
    onSuccess: (deletedTimetableEntryId) => {
      queryClient.removeQueries({
        queryKey: ["timetableEntry", deletedTimetableEntryId],
      });
      toast.custom(
        <ToastSuccess
          title={tr("Timetable Entry Deleted Successfully")}
          description={tr("Your timetable entry has been deleted successfully.")}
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
