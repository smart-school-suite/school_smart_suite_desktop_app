import { useQuery } from "@tanstack/react-query";
import { getAdditionalFeeCategoryDetails } from "../../services/additionalFee";
import { additionalFeeKeys } from "./additionalFeeKeys";

export const useGetAdditionalFeeCategoryDetails = (categoryId) =>
  useQuery({
    queryKey: additionalFeeKeys.categoryDetail(categoryId),
    queryFn: () => getAdditionalFeeCategoryDetails(categoryId),
    enabled: !!categoryId,
  });
