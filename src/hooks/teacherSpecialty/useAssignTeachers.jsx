import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { assignTeachers } from "../../services/teacherSpecialty";
import {
  invalidateTeachingQueries,
  TEACHER_SPECIALTY_QUERY_KEYS,
} from "../teacher/teachingAssignmentQueries";

export const useAssignTeachers = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: assignTeachers,
    onSuccess: () => {
      invalidateTeachingQueries(queryClient, TEACHER_SPECIALTY_QUERY_KEYS);
      toast.custom(
        <ToastSuccess
          title={"Teachers Assigned"}
          description={
            "Teacher Has Been Successfully Assigned to this specialty"
          }
        />,
      );
    },
  });
};
