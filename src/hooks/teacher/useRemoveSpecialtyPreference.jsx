import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { removeSpecialtyPreferences } from "../../services/teacher";
import {
  invalidateTeachingQueries,
  TEACHER_SPECIALTY_QUERY_KEYS,
} from "./teachingAssignmentQueries";

export const useRemoveSpecialtyPreference = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeSpecialtyPreferences,
    onSuccess: () => {
      invalidateTeachingQueries(queryClient, TEACHER_SPECIALTY_QUERY_KEYS);
      toast.custom(
        <ToastSuccess
          title={"Preferences Removed"}
          description={"Teacher Specialty Preferences Successfully removed"}
        />,
      );
    },
  });
};
