import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { removeAssignedTeacherCourse } from "../../services/teacherCourse";
import {
  invalidateTeachingQueries,
  TEACHER_COURSE_QUERY_KEYS,
} from "../teacher/teachingAssignmentQueries";

export const useRemoveAssignedTeacherCourse = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeAssignedTeacherCourse,
    onSuccess: () => {
      invalidateTeachingQueries(queryClient, TEACHER_COURSE_QUERY_KEYS);
      handleClose?.();
      toast.custom(
        <ToastSuccess
          title={"Delete Successfull"}
          description={"Teacher Assigned Courses Removed Successfully"}
        />,
      );
    },
  });
};
