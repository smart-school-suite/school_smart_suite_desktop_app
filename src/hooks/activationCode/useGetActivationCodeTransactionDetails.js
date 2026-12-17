import { useQuery } from "@tanstack/react-query";
import { getActivationCodeTransactionDetails } from "../../services/activationCode";

export const useGetActivationCodeTransactionDetails = (transactionId) => {
  return useQuery({
    queryKey: ["activationCodeTransaction", transactionId],
    queryFn: () => getActivationCodeTransactionDetails(transactionId),
    enabled: Boolean(transactionId),
    retry: false,
  });
};
