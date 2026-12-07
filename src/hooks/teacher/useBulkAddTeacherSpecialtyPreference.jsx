import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { bulkAddTeacherSpecialtyPreference } from "../../services/teacher";
import {
  invalidateTeachingQueries,
  TEACHER_SPECIALTY_QUERY_KEYS,
} from "./teachingAssignmentQueries";

export const useBulkAddTeacherSpecialtyPreference = (handleClose, resetAll) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkAddTeacherSpecialtyPreference,
    onSuccess: () => {
      invalidateTeachingQueries(queryClient, TEACHER_SPECIALTY_QUERY_KEYS);
      handleClose?.();
      resetAll?.();
      toast.custom(
        <ToastSuccess
          title={"Preference Added"}
          description={"Teacher Specialty Preferences Added Successfully"}
        />,
      );
    },
  });
};
