import { registrationFeeKeys } from "./registrationFeeKeys";
import { useQuery } from "@tanstack/react-query";
import { getRegistrationFeeTransactionDetails } from "../../services/registrationFee";

export const useGetRegistrationFeeTransactionDetails = (transactionId) => {
     return useQuery({
         queryKey: registrationFeeKeys.transaction(transactionId),
         queryFn:() => getRegistrationFeeTransactionDetails(transactionId)
     })
}