import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext } from "react";
import toast from "react-hot-toast";
import ToastDanger from "../../components/Toast/ToastDanger";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { configureCandidateOrder, getCandidateOrder, getCandidateOrderExams, getCandidateSheets } from "../../services/examCandidateOrder";
import { configureResitCandidateOrder, getResitCandidateOrder, getResitCandidateOrderExams, getResitCandidateSheets } from "../../services/resitCandidateOrder";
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
    keys: { exams: "exam-candidate-order-exams", order: "exam-candidate-order", sheets: "exam-candidate-sheets" },
    list: getCandidateOrderExams,
    sheets: getCandidateSheets,
    get: getCandidateOrder,
    configure: configureCandidateOrder,
    // Every paper is sat by all the exam's candidates.
    perPaper: false,
    get examHeader() { return tr("Exam"); },
    // The download of the lists posted on exam days.
    download: {
      kind: null,
      filePrefix: "candidate-lists",
      get drawerTitle() { return tr("Download Candidate Lists"); },
      get whichTitle() { return tr("Which exam?"); },
      get daysLabel() { return tr("Exam days"); },
      allDays: (count) => tr("All {{count}} exam days", { count }),
      get noDates() { return tr("No paper of this exam has a date yet."); },
      get hallNote() { return tr("Candidates are shared among halls by hall capacity. The lists give each candidate a hall, not a seat: the invigilators seat them."); },
      get savedHint() { return tr("Print them and post them before the exam starts."); },
      savedTo: (path) => tr("Saved to {{path}}. Print them and post them before the exam starts.", { path }),
    },
    get emptyTitle() { return tr("No exam timetables yet"); },
    get emptyText() { return tr("Exams appear here once their timetable is activated. Then you can decide which candidates sit in which hall."); },
  },
  resit: {
    id: "resit",
    idOf: (row) => row?.resit_exam_id,
    keys: { exams: "resit-candidate-order-exams", order: "resit-candidate-order", sheets: "resit-candidate-sheets" },
    list: getResitCandidateOrderExams,
    sheets: getResitCandidateSheets,
    get: getResitCandidateOrder,
    configure: configureResitCandidateOrder,
    // Each paper is sat only by the students resitting its course.
    perPaper: true,
    get examHeader() { return tr("Resit Exam"); },
    // Resit lists name the resit everywhere: the exam type alone reads like the normal exam on a notice board.
    download: {
      get kind() { return tr("Resit"); },
      filePrefix: "resit-candidate-lists",
      get drawerTitle() { return tr("Download Resit Candidate Lists"); },
      get whichTitle() { return tr("Which resit?"); },
      get daysLabel() { return tr("Resit days"); },
      allDays: (count) => tr("All {{count}} resit days", { count }),
      get noDates() { return tr("No paper of this resit has a date yet."); },
      get hallNote() { return tr("Each paper lists only the students resitting its course, shared among its halls by hall capacity. The lists give each student a hall, not a seat: the invigilators seat them."); },
      get savedHint() { return tr("Print them and post them before the resit starts."); },
      savedTo: (path) => tr("Saved to {{path}}. Print them and post them before the resit starts.", { path }),
    },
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

/** The wall lists of several exams: every sitting with its halls (shared halls merged) and their candidates. */
export const useCandidateSheets = (examIds) => {
  const source = useCandidateOrderSource();
  return useQuery({
    queryKey: [source.keys.sheets, examIds],
    queryFn: () => source.sheets(examIds),
    enabled: examIds.length > 0,
  });
};

/**
 * Orders several exams' candidates at once (the ones not ordered yet, or
 * out of date), then refreshes the lists. Quiet: the caller says it worked.
 */
export const useOrderManyCandidateOrders = () => {
  const source = useCandidateOrderSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ examIds, method }) => {
      for (const examId of examIds) {
        // One after another: each one replaces that exam's order in a transaction.
        await source.configure({ examId, method });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [source.keys.exams] });
      queryClient.invalidateQueries({ queryKey: [source.keys.order] });
      queryClient.invalidateQueries({ queryKey: [source.keys.sheets] });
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
