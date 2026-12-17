import { getAdditionalFeeTransactionDetails } from "../../services/additionalFee";
import { additionalFeeKeys } from "./additionalFeeKeys";
import { useQuery } from "@tanstack/react-query";

export const useGetAdditionalFeeTransactionDetails = (transactionId) => {
      return useQuery({
              queryKey: additionalFeeKeys.transaction(transactionId),
              queryFn: () => getAdditionalFeeTransactionDetails(transactionId),
              enabled: !!transactionId,
     });
}