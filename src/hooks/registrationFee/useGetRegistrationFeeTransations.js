import { registrationFeeKeys } from "./registrationFeeKeys";
import { useQuery } from "@tanstack/react-query";
import { getRegistrationFeeTransactions } from "../../services/registrationFee";

export const useGetRegistrationFeeTransations = () => {
    return useQuery({
         queryKey: registrationFeeKeys.transactions,
         queryFn:() => getRegistrationFeeTransactions()
    })
}