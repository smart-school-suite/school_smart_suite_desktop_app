import { registrationFeeKeys } from "./registrationFeeKeys";
import { useQuery } from "@tanstack/react-query";
import { getRegistrationFeeDetails } from "../../services/registrationFee";

export const useGetRegistrationFeeDetails = (feeId) => {
  return useQuery({
    queryKey: registrationFeeKeys.detail(feeId),
    queryFn: () => getRegistrationFeeDetails(feeId),
  });
};
