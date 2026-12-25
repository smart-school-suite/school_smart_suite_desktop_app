import { CANDIDATE_ORDER_SOURCES } from "../../hooks/examCandidateOrder";
import { CandidateOrderPage } from "../Exam/ExamCandidateOrder";

/**
 * The exam candidate order page for resit exams: one order of the resit
 * students decides who sits in which hall, each paper seating only the
 * students resitting its course.
 */
function ResitCandidateOrder() {
  return <CandidateOrderPage source={CANDIDATE_ORDER_SOURCES.resit} />;
}

export default ResitCandidateOrder;
