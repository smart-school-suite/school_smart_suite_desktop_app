import { useQuery } from "@tanstack/react-query";
import { additionalFeeKeys } from "./additionalFeeKeys";
import { getStudentAdditionalFees } from "../../services/additionalFee";

export const useGetAdditionalFees = () => {
    return useQuery({
        queryKey: additionalFeeKeys.list,
        queryFn:  () => getStudentAdditionalFees(),
      }); 
}