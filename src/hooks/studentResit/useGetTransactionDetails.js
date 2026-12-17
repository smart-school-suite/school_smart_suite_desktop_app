import { resitFeeKeys } from "./resitFeeKeys";
import { useQuery } from "@tanstack/react-query";
import { getTransactionDetails } from "../../services/studentResit";

export const useGetTransactionDetails = (transactionId) => {
    return useQuery({
         queryKey: resitFeeKeys.transaction(transactionId),
         queryFn:() => getTransactionDetails(transactionId)
    })
}