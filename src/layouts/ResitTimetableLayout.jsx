import { TimetablePageLayout } from "./ExamTimetableLayout";
import { tr } from "../i18n/T";

// Same tabs as the exam timetable; invigilators have their own page, as for exams.
const RESIT_TABS = [
  { get title() { return tr("Resit Timetable"); }, path: "/resit-timetable" },
  { get title() { return tr("Joint Course Timetable"); }, path: "/resit/joint-course-timetable" },
  { get title() { return tr("Candidate Order"); }, path: "/resit-timetable/candidate-order" },
];

/** Same page head as the exam timetable, with the resit pages as tabs. */
function ResitTimetableLayout() {
  return <TimetablePageLayout heading={tr("Manage Resit Timetable")} tabs={RESIT_TABS} />;
}
export default ResitTimetableLayout;
