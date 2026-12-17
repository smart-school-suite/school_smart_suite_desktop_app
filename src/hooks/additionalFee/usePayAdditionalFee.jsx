import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateAdditionalFeePayments } from "./additionalFeeKeys";
import { payAdditionalFee } from "../../services/additionalFee";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const usePayAdditionalFee =  (handleClose, additionalFeeId) => {
     const queryClient = useQueryClient();
     return useMutation({
         mutationFn:payAdditionalFee,
         onSuccess: () => {
             invalidateAdditionalFeePayments(queryClient, { feeIds: additionalFeeId });
             if(handleClose){
                handleClose();
             }

             toast.custom(
                <ToastSuccess 
                  title={"Transaction Successfull"}
                  description={"Additional Fees Paid Successfully"}
                />
             )
         },
     });
}