import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { assignTeacherCourse } from "../../services/teacherCourse";
import {
  invalidateTeachingQueries,
  TEACHER_COURSE_QUERY_KEYS,
} from "../teacher/teachingAssignmentQueries";

export const useAssignTeacherCourse = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: assignTeacherCourse,
    onSuccess: () => {
      invalidateTeachingQueries(queryClient, TEACHER_COURSE_QUERY_KEYS);
      handleClose?.();
      toast.custom(
        <ToastSuccess
          title={"Course Assigned"}
          description={"Teacher Course Assigned Successfully"}
        />,
      );
    },
  });
};
