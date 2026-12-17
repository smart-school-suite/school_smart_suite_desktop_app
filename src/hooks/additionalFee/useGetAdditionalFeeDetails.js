import { useQuery } from "@tanstack/react-query";
import { additionalFeeKeys } from "./additionalFeeKeys";
import { getAdditionalFeeDetails } from "../../services/additionalFee";

export const useGetAdditionalFeeDetails = (additionalFeeId) => {
  return useQuery({
    queryKey: additionalFeeKeys.detail(additionalFeeId),
    queryFn: () => getAdditionalFeeDetails(additionalFeeId),
    enabled: !!additionalFeeId,
  });
};
