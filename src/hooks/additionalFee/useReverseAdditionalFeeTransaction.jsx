import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateAdditionalFeePayments } from "./additionalFeeKeys";
import { reverseAdditionalFeeTransaction } from "../../services/additionalFee";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useReverseAdditionalFeeTransaction = (handleClose, transactionId) => {
     const queryClient = useQueryClient();
     return useMutation({
         mutationFn:reverseAdditionalFeeTransaction,
         onSuccess: () => {
             invalidateAdditionalFeePayments(queryClient, { transactionIds: transactionId });
             if(handleClose){
                handleClose();
             }

             toast.custom(
                <ToastSuccess
                  title={"Transaction Successfull"}
                  description={"Transaction Successfully Reversed"}
                />
             )
         },
     })
}