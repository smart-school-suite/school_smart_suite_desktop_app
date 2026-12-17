import { resitFeeKeys } from "./resitFeeKeys";
import { useQuery } from "@tanstack/react-query";
import { getResitPaymentTransactions } from "../../services/studentResit";

export const useGetResitTransactions = () => {
    return useQuery({
        queryKey: resitFeeKeys.transactions,
        queryFn:() => getResitPaymentTransactions()
    })
}