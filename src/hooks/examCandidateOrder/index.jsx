import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext } from "react";
import toast from "react-hot-toast";
import ToastDanger from "../../components/Toast/ToastDanger";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { configureCandidateOrder, getCandidateOrder, getCandidateOrderExams } from "../../services/examCandidateOrder";
import { configureResitCandidateOrder, getResitCandidateOrder, getResitCandidateOrderExams } from "../../services/resitCandidateOrder";
import { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

/**
 * Where a candidate order comes from: the exams, or the resit exams, whose
 * papers each seat only the students resitting their course. The page and its
 * drawers read it with useCandidateOrderSource().
 */
export const CANDIDATE_ORDER_SOURCES = Object.freeze({
  exam: {
    id: "exam",
    idOf: (row) => row?.exam_id,
    keys: { exams: "exam-candidate-order-exams", order: "exam-candidate-order" },
    list: getCandidateOrderExams,
    get: getCandidateOrder,
    configure: configureCandidateOrder,
    // Every paper is sat by all the exam's candidates.
    perPaper: false,
    get examHeader() { return tr("Exam"); },
    get emptyTitle() { return tr("No exam timetables yet"); },
    get emptyText() { return tr("Exams appear here once their timetable is activated. Then you can decide which candidates sit in which hall."); },
  },
  resit: {
    id: "resit",
    idOf: (row) => row?.resit_exam_id,
    keys: { exams: "resit-candidate-order-exams", order: "resit-candidate-order" },
    list: getResitCandidateOrderExams,
    get: getResitCandidateOrder,
    configure: configureResitCandidateOrder,
    // Each paper is sat only by the students resitting its course.
    perPaper: true,
    get examHeader() { return tr("Resit Exam"); },
    get emptyTitle() { return tr("No resit timetables yet"); },
    get emptyText() { return tr("Resit exams appear here once their timetable is activated. Then you can decide which students sit in which hall."); },
  },
});

const CandidateOrderSourceContext = createContext(CANDIDATE_ORDER_SOURCES.exam);
export const CandidateOrderSourceProvider = CandidateOrderSourceContext.Provider;
export const useCandidateOrderSource = () => useContext(CandidateOrderSourceContext);

/** The exams (or resit exams) with an active timetable, each with the state of its candidate order. */
export const useCandidateOrderExams = () => {
  const source = useCandidateOrderSource();
  return useQuery({ queryKey: [source.keys.exams], queryFn: source.list });
};

/** One exam's order and the candidates of each hall of each paper. */
export const useCandidateOrder = (examId) => {
  const source = useCandidateOrderSource();
  return useQuery({
    queryKey: [source.keys.order, examId],
    queryFn: () => source.get(examId),
    enabled: !!examId,
  });
};

export const useConfigureCandidateOrder = () => {
  const source = useCandidateOrderSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: source.configure,
    onSuccess: (response, { examId }) => {
      queryClient.setQueryData([source.keys.order, examId], response);
      queryClient.invalidateQueries({ queryKey: [source.keys.exams] });
      toast.custom(
        <ToastSuccess
          title={tr("Candidate Order Saved")}
          description={tr("Every paper's halls now list the candidates who sit in them.")}
        />,
      );
    },
    onError: (error) =>
      toast.custom(
        <ToastDanger
          title={translateServer(error?.response?.data?.errors?.title) ?? tr("Could Not Save the Order")}
          description={
            translateServer(error?.response?.data?.errors?.description) ?? tr("Something went wrong. Please try again.")
          }
        />,
      ),
  });
};
