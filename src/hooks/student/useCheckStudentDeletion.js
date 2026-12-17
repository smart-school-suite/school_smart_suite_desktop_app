import { useQuery } from "@tanstack/react-query";
import { checkStudentDeletion } from "../../services/student";

/**
 * Asks the server which of the given students can be deleted. Students with
 * payments, scores or other history are kept; the result says why.
 */
export const useCheckStudentDeletion = (studentIds) =>
  useQuery({
    queryKey: ["studentDeletionCheck", [...studentIds].sort()],
    queryFn: () => checkStudentDeletion(studentIds),
    select: (response) => response?.data,
    enabled: studentIds.length > 0,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
