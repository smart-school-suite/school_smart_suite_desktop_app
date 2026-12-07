import { JOINT_COURSE_ASSIGNMENT_KEY } from "../jointCourse/useGetJointCourseAssignment";
import { JOINT_COURSE_TERM_KEY } from "../jointCourseTimetable/useGetJointCourseTerm";

/**
 * Cached queries that show who teaches what, grouped by the change that makes
 * them stale. Every teacher-course and teacher-specialty mutation refreshes its
 * group through invalidateTeachingQueries, so no screen keeps old data.
 *
 * Keys are prefixes on purpose: they refresh every specialty, not only the one
 * selected in the level → specialty navigator. A course can belong to several
 * specialties (and levels), and a teacher to several specialties, so one change
 * shows up in other specialties' lists too. Only queries on screen refetch now;
 * the rest are marked stale and refetch when opened.
 */

// A teacher was assigned to, changed on or removed from a course.
export const TEACHER_COURSE_QUERY_KEYS = [
  ["course-specialty"], // a specialty's courses with their teacher (Teacher Course page)
  ["teachersBySpecialty"], // teacher cards: num_assigned_courses
  ["assignedTeacherCourses"],
  ["assignableTeacherCourses"],
  [JOINT_COURSE_ASSIGNMENT_KEY], // a joint course's current lecturer
  [JOINT_COURSE_TERM_KEY], // joint course slots are checked against the lecturer's time
  ["teachers-schoolsemester"], // timetable teacher list: courses_count
  ["semester-timetable-courses"], // a teacher's courses in the timetable editor
  ["semester-timetable-recommended-slots"], // recommendations use the course's teacher
];

// A teacher was added to or removed from a specialty. Specialty "preferences"
// are the same teacher-specialty records on the server.
export const TEACHER_SPECIALTY_QUERY_KEYS = [
  ["teachersBySpecialty"], // the specialty's teachers, and num_assigned_specialties elsewhere
  ["specialty-assignable-teachers"],
  ["teachers"], // teacher list: specialties and num_assigned_specialties
  ["teacher-assigned-specialties"],
  ["teacherSpecialtyPreference"],
  ["availableTeacherSpecialtyPreference"],
  ["assignableTeacherCourses"], // a teacher can only take courses of their specialties
  ["teachers-schoolsemester"], // timetable teacher list is filtered by specialty
];

export const invalidateTeachingQueries = (queryClient, queryKeys) =>
  Promise.all(queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
