import { createContext, useContext } from "react";
import { useSelector } from "react-redux";
import { useGetExams } from "../hooks/exam/useGetExams";
import { examJointCourseHooks } from "../hooks/examJointCourseTimetable";
import { resitJointCourseHooks } from "../hooks/resitJointCourseTimetable";
import { useGetAllResitExams } from "../hooks/resitExam/useGetResitExams";
import { setExamJointCourseTerm, setSelectedExamJointCourse } from "../Slices/ExamJointCourse/examJointCourseTimetableSlice";
import { resitJointCourseTimetableActions } from "../Slices/ResitJointCourse/resitJointCourseTimetableSlice";
import { tr } from "../i18n/T";

/**
 * A joint course timetable: exams shared by several specialties, or resits
 * several specialties sit. Both use the same page, components and API shapes;
 * a kind says which hooks, state and words they use.
 */
export const EXAM_JOINT_COURSE_KIND = Object.freeze({
  id: "exam",
  stateKey: "examJointCourseTimetable",
  hooks: examJointCourseHooks,
  actions: { setTerm: setExamJointCourseTerm, setSelected: setSelectedExamJointCourse },
  // Exams to link to their joint exams with "Find joint exams".
  useSyncIds: () => {
    const { data } = useGetExams();
    return (data?.data ?? []).filter((exam) => exam.exam_type !== "resit").map((exam) => exam.id);
  },
  copy: {
    get listTitle() { return tr("Joint exams"); },
    get find() { return tr("Find joint exams"); },
    get finding() { return tr("Finding joint exams…"); },
    get findHint() { return tr("Links every exam to the courses it shares with other specialties. New exams are linked when they are created."); },
    get search() { return tr("Find a joint exam"); },
    get choose() { return tr("Choose an academic year and exam above."); },
    get loadError() { return tr("Could not load joint exams."); },
    get category() { return tr("Joint exam"); },
    noun: "joint exam",
    timetables: "exam timetables",
    sitsTogether: "specialties sit it together",
    get selectHint() { return tr("Select a joint exam from the list to see and set its time."); },
    get noTermHint() { return tr("Choose an academic year and exam to see the courses several specialties sit together."); },
    get noTime() { return tr("Find the times every linked specialty is free, then pick one."); },
    get period() { return tr("Exam period"); },
    term: {
      get title() { return tr("Select academic year and exam"); },
      get hint() { return tr("Choose which exam's joint courses to schedule"); },
      get search() { return tr("Search academic year or exam"); },
      get empty() { return tr("No exams found. Create an exam first."); },
    },
    termMeta: (term) =>
      term.joint_course_count === 0 ? tr("No joint exams") : tr("{{configured_count}} of {{joint_course_count}} joint exams set", { configured_count: term.configured_count, joint_course_count: term.joint_course_count }),
  },
});

export const RESIT_JOINT_COURSE_KIND = Object.freeze({
  id: "resit",
  stateKey: "resitJointCourseTimetable",
  hooks: resitJointCourseHooks,
  actions: { setTerm: resitJointCourseTimetableActions.setExamJointCourseTerm, setSelected: resitJointCourseTimetableActions.setSelectedExamJointCourse },
  useSyncIds: () => {
    const { data } = useGetAllResitExams();
    return (data?.data ?? []).map((resitExam) => resitExam.id);
  },
  copy: {
    get listTitle() { return tr("Joint resits"); },
    get find() { return tr("Find joint resits"); },
    get finding() { return tr("Finding joint resits…"); },
    get findHint() { return tr("Checks who resits what and links every resit exam to the courses other specialties resit too. Opening a term does this as well."); },
    get search() { return tr("Find a joint resit"); },
    get choose() { return tr("Choose an academic year and resit exam above."); },
    get loadError() { return tr("Could not load joint resits."); },
    get category() { return tr("Joint resit"); },
    noun: "joint resit",
    timetables: "resit timetables",
    sitsTogether: "specialties resit it together",
    get selectHint() { return tr("Select a joint resit from the list to see and set its time."); },
    get noTermHint() { return tr("Choose an academic year and resit exam to see the courses students of several specialties resit together."); },
    get noTime() { return tr("Find the times every candidate is free, then pick one."); },
    get period() { return tr("Resit period"); },
    term: {
      get title() { return tr("Select academic year and resit exam"); },
      get hint() { return tr("Choose which resit exam's joint courses to schedule"); },
      get search() { return tr("Search academic year or resit exam"); },
      get empty() { return tr("No resit exams found. Resit exams are created when students fail courses."); },
    },
    termMeta: (term) =>
      term.joint_course_count === 0 ? tr("No joint resits yet") : tr("{{configured_count}} of {{joint_course_count}} joint resits set", { configured_count: term.configured_count, joint_course_count: term.joint_course_count }),
  },
});

export const JointCourseKindContext = createContext(EXAM_JOINT_COURSE_KIND);
export const JointCourseKindProvider = JointCourseKindContext.Provider;
export const useJointCourseKind = () => useContext(JointCourseKindContext);

/** Reads the current kind's page state. */
export function useJointCourseState(select) {
  const kind = useJointCourseKind();
  return useSelector((state) => select(state[kind.stateKey]));
}
