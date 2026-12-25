import { useQuery } from "@tanstack/react-query";
import { getResitExamUpdateRules } from "../../services/resitExam";

export const useGetResitExamUpdateRules = (resitExamId, options = {}) =>
  useQuery({
    queryKey: ["resit-exam-update-rules", resitExamId],
    queryFn: () => getResitExamUpdateRules(resitExamId),
    enabled: Boolean(resitExamId),
    // Rules depend on today's date and on related records; always re-check.
    staleTime: 0,
    ...options,
  });
