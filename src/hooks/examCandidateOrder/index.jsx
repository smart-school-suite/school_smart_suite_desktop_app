import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import ToastDanger from "../../components/Toast/ToastDanger";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { configureCandidateOrder, getCandidateOrder, getCandidateOrderExams } from "../../services/examCandidateOrder";
import { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

export const CANDIDATE_ORDER_KEYS = Object.freeze({
  exams: "exam-candidate-order-exams",
  order: "exam-candidate-order",
});

/** The exams with an active timetable, each with the state of its candidate order. */
export const useCandidateOrderExams = () =>
  useQuery({ queryKey: [CANDIDATE_ORDER_KEYS.exams], queryFn: getCandidateOrderExams });

/** One exam's order and the candidates of each hall of each paper. */
export const useCandidateOrder = (examId) =>
  useQuery({
    queryKey: [CANDIDATE_ORDER_KEYS.order, examId],
    queryFn: () => getCandidateOrder(examId),
    enabled: !!examId,
  });

export const useConfigureCandidateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: configureCandidateOrder,
    onSuccess: (response, { examId }) => {
      queryClient.setQueryData([CANDIDATE_ORDER_KEYS.order, examId], response);
      queryClient.invalidateQueries({ queryKey: [CANDIDATE_ORDER_KEYS.exams] });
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
