import { useQuery } from "@tanstack/react-query";
import { getTransferRequest } from "../../services/studentTransfer";

/** One request, with the student's full record while it is pending and the placement options when it is ours to decide. */
export const useGetTransferRequest = (requestId) =>
  useQuery({
    queryKey: ["studentTransfer", requestId],
    queryFn: () => getTransferRequest(requestId),
    enabled: Boolean(requestId),
  });
