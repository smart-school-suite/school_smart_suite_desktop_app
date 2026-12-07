import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { removeTeachers } from "../../services/teacherSpecialty";
import {
  invalidateTeachingQueries,
  TEACHER_SPECIALTY_QUERY_KEYS,
} from "../teacher/teachingAssignmentQueries";

export const useRemoveTeachers = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeTeachers,
    onSuccess: () => {
      invalidateTeachingQueries(queryClient, TEACHER_SPECIALTY_QUERY_KEYS);
      handleClose?.();
      toast.custom(
        <ToastSuccess
          title={"Teachers Removed"}
          description={"The teachers have been removed from this specialty"}
        />,
      );
    },
  });
};
