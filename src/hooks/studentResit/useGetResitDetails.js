import { resitFeeKeys } from "./resitFeeKeys";
import { useQuery } from "@tanstack/react-query";
import { getResitDetails } from "../../services/studentResit";

export const useGetResitDetails = (resitId) => {
  return useQuery({
    queryKey: resitFeeKeys.detail(resitId),
    queryFn: () => getResitDetails(resitId),
    enabled: Boolean(resitId),
  });
};
