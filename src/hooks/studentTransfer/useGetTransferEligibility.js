import { useQuery } from "@tanstack/react-query";
import { getTransferEligibility } from "../../services/studentTransfer";

/** Whether the student already has a pending request, and whether unpaid tuition blocks a transfer to another school. */
export const useGetTransferEligibility = (studentId) =>
  useQuery({
    queryKey: ["studentTransferEligibility", studentId],
    queryFn: () => getTransferEligibility(studentId),
    enabled: Boolean(studentId),
  });
