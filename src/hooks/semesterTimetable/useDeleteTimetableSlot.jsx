import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastDanger from "../../components/Toast/ToastDanger";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { deleteTimetableSlot } from "../../services/semesterTimetable";
import { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

/** Removes a lecture from a timetable version and shows the version's new slots at once. */
export const useDeleteTimetableSlot = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTimetableSlot,
    onSuccess: (response, { versionId }) => {
      const slots = response?.data?.slots;
      if (slots) {
        queryClient.setQueryData(["timetable-slots", versionId], (current) => ({ ...(current ?? {}), data: slots }));
      } else {
        queryClient.invalidateQueries({ queryKey: ["timetable-slots", versionId] });
      }
      const name = response?.data?.deleted?.course_name;
      toast.custom(
        <ToastSuccess
          title={tr("Lecture Removed")}
          description={name ? tr("{{name}} was removed. That time slot is now free.", { name }) : tr("The lecture was removed. That time slot is now free.")}
        />,
      );
    },
    onError: (error) =>
      toast.custom(
        <ToastDanger
          title={translateServer(error?.response?.data?.errors?.title) ?? tr("Could Not Remove the Lecture")}
          description={translateServer(error?.response?.data?.errors?.description) ?? tr("Something went wrong. Please try again.")}
        />,
      ),
  });
};
