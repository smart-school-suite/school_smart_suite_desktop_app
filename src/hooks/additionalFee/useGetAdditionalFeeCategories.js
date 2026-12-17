import { useQuery } from "@tanstack/react-query";
import { additionalFeeKeys } from "./additionalFeeKeys";
import { getAdditionalFeeCategory } from "../../services/additionalFee";
import { retryUnlessEmpty } from "../../utils/query/emptyList";

export const useGetAdditionalFeeCategory = (options = {}) => {
  return useQuery({
    queryKey: additionalFeeKeys.categories,
    queryFn: () => getAdditionalFeeCategory(),
    // The API answers "no categories yet" with 404: don't retry that.
    retry: retryUnlessEmpty,
    ...options,
  });
};
