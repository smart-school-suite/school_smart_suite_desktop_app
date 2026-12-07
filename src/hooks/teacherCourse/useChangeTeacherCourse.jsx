import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { changeTeacherCourse } from "../../services/teacherCourse";
import {
  invalidateTeachingQueries,
  TEACHER_COURSE_QUERY_KEYS,
} from "../teacher/teachingAssignmentQueries";

export const useChangeTeacherCourse = (handleClose) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changeTeacherCourse,
    onSuccess: () => {
      invalidateTeachingQueries(queryClient, TEACHER_COURSE_QUERY_KEYS);
      handleClose?.();
      toast.custom(
        <ToastSuccess
          title={"Change Successfull"}
          description={"Teacher For this course has been changed successfully"}
        />,
      );
    },
  });
};
