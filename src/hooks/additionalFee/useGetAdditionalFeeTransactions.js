import { useQuery } from "@tanstack/react-query";
import { additionalFeeKeys } from "./additionalFeeKeys";
import { getAdditionalFeeTransactions } from "../../services/additionalFee";

export const useGetAdditionalFeeTransactions = () => {
     return useQuery({
            queryKey: additionalFeeKeys.transactions,
            queryFn:  () => getAdditionalFeeTransactions(),
    }); 
}