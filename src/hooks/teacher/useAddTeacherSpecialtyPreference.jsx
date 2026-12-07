import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { addTeacherSpecialtyPreference } from "../../services/teacher";
import {
  invalidateTeachingQueries,
  TEACHER_SPECIALTY_QUERY_KEYS,
} from "./teachingAssignmentQueries";

export const useAddTeacherSpecialtyPreference = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addTeacherSpecialtyPreference,
    onSuccess: () => {
      invalidateTeachingQueries(queryClient, TEACHER_SPECIALTY_QUERY_KEYS);
      toast.custom(
        <ToastSuccess
          title={"Preference Added"}
          description={"Teacher Specialty Perference Added Successfully"}
        />,
      );
    },
  });
};
