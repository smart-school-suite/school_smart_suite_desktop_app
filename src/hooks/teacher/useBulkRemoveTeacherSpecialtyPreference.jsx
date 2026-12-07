import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { bulkRemoveTeacherSpecialtyPreference } from "../../services/teacher";
import {
  invalidateTeachingQueries,
  TEACHER_SPECIALTY_QUERY_KEYS,
} from "./teachingAssignmentQueries";

export const useBulkRemoveTeacherSpecialtyPreference = (handleClose, resetAll) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkRemoveTeacherSpecialtyPreference,
    onSuccess: () => {
      invalidateTeachingQueries(queryClient, TEACHER_SPECIALTY_QUERY_KEYS);
      handleClose?.();
      resetAll?.();
      toast.custom(
        <ToastSuccess
          title={"Preference Removed"}
          description={"Teacher Specialty Preferences Removed Successfully"}
        />,
      );
    },
  });
};
