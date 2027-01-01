import { useQuery } from "@tanstack/react-query";
import { getTransferRequests } from "../../services/studentTransfer";

/** The branch's transfer requests: those it received (incoming) or sent (outgoing). */
export const useGetTransferRequests = (direction) =>
  useQuery({
    queryKey: ["studentTransfers", direction],
    queryFn: () => getTransferRequests({ direction }),
  });
