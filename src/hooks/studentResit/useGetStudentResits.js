import { resitFeeKeys } from "./resitFeeKeys";
import { useQuery } from "@tanstack/react-query";
import { getAllResits } from "../../services/studentResit";

export const useGetStudentResits = () => {
    return useQuery({
         queryKey: resitFeeKeys.list,
         queryFn:() => getAllResits()
    })
}