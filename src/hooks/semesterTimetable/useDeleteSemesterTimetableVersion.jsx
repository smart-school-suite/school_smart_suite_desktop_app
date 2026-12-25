import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import ToastDanger from "../../components/Toast/ToastDanger";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import toast from "react-hot-toast";
import { deleteSemesterTimetableVersion } from "../../services/semesterTimetable";
import { setTimetableVersion } from "../../Slices/SemesterTimetable/semesterTimetableSlice";
import { VERSION_CONSTRAINTS_KEY } from "./useVersionConstraints";
import { tr } from "../../i18n/T";

export const useDeleteSemesterTimetableVersion = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const selectedId = useSelector((state) => state.semesterTimetable.timetableVersion?.id);
  return useMutation({
    mutationFn: (version) => deleteSemesterTimetableVersion(version.id),
    onSuccess: (_response, version) => {
      // Viewing it: the latest remaining version opens instead.
      if (version.id === selectedId) dispatch(setTimetableVersion(null));
      queryClient.removeQueries({ queryKey: [VERSION_CONSTRAINTS_KEY, version.id] });
      queryClient.invalidateQueries({
        queryKey: ["semester-timetable-versions"],
      });
      toast.custom(
        <ToastSuccess
          title={tr("Timetable Version Deleted")}
          description={tr("{{label}} and its settings were deleted.", { label: version.label })}
        />,
      );
    },
    onError: (error) => {
      // e.g. the version became active or started generating meanwhile.
      queryClient.invalidateQueries({ queryKey: ["semester-timetable-versions"] });
      toast.custom(
        <ToastDanger
          title={error?.response?.data?.errors?.title ?? tr("Version Not Deleted")}
          description={
            error?.response?.data?.errors?.description ??
            tr("The version could not be deleted. Please try again.")
          }
        />,
      );
    },
  });
};
