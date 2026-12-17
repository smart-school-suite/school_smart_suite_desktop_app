import { useQuery } from "@tanstack/react-query";
import { getSchoolSemesterJointCourses } from "../../services/jointCourseTimetable";

export const SEMESTER_JOINT_COURSES_KEY = "semester-joint-courses";

/**
 * Joint courses of a school semester: { term, summary, courses }. Their times
 * come from the joint course timetable and are placed in the semester
 * timetable as they are when it is generated.
 */
export const useSemesterJointCourses = (schoolSemesterId) =>
  useQuery({
    queryKey: [SEMESTER_JOINT_COURSES_KEY, schoolSemesterId],
    queryFn: () => getSchoolSemesterJointCourses(schoolSemesterId),
    enabled: Boolean(schoolSemesterId),
  });
