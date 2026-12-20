import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import {
  assignTeacherCourse,
  changeTeacherCourse,
} from "../../services/teacherCourse";
import {
  invalidateTeachingQueries,
  TEACHER_COURSE_QUERY_KEYS,
} from "../teacher/teachingAssignmentQueries";
import { tr } from "../../i18n/T";

/**
 * Assigns a teacher to a joint course, or replaces the current one, through
 * the existing teacher-course endpoints. Both run in a transaction on the
 * server, so a failed change leaves the current teacher in place.
 */
export const useSaveJointCourseAssignment = (courseId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ teacherId, replacingTeacherId }) =>
      replacingTeacherId
        ? changeTeacherCourse({
            course_id: courseId,
            new_teacher_id: teacherId,
            old_teacher_id: replacingTeacherId,
          })
        : assignTeacherCourse({
            teacher_id: teacherId,
            courseIds: [{ course_id: courseId }],
          }),
    onSuccess: (_, { replacingTeacherId, teacherName }) => {
      // Same teacher-course change as the Teacher Course page: refresh every
      // view of it, including this joint course's assignment and timetable.
      invalidateTeachingQueries(queryClient, TEACHER_COURSE_QUERY_KEYS);
      toast.custom(
        <ToastSuccess
          title={replacingTeacherId ? "Teacher Changed" : "Teacher Assigned"}
          description={tr("{{teacherName}} now teaches this joint course.", { teacherName: teacherName ?? tr("The teacher") })}
        />,
      );
    },
  });
};
