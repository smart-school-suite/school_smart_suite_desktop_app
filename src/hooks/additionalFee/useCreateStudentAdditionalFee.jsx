import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateAdditionalFees } from "./additionalFeeKeys";
import { createStudentAdditionalFee } from "../../services/additionalFee";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useCreateStudentAdditionalFee = (handleClose) => {
     const queryClient = useQueryClient();
     return useMutation({
         mutationFn:createStudentAdditionalFee,
         onSuccess: () => {
             invalidateAdditionalFees(queryClient);
             if(handleClose){
                handleClose();
             }

             toast.custom(
                <ToastSuccess 
                  title={"Additional Fee Created"}
                  description={"Additional Fee Created Successfully"}
                />
             )
         },
     })
}
