import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateAdditionalFeePayments } from "./additionalFeeKeys";
import { bulkPayAdditionalFee } from "../../services/additionalFee";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useBulkPayAdditionalFee = (handleClose, resetAll) => {
     const queryClient = useQueryClient();
     return useMutation({
         mutationFn:bulkPayAdditionalFee,
         onSuccess: (_data, variables) => {
            invalidateAdditionalFeePayments(queryClient, { feeIds: (variables?.additional_fee ?? []).map((fee) => fee.fee_id) });
            if(handleClose){
                handleClose();
            }

            if(resetAll){
                resetAll();
            }

            toast.custom(
                 <ToastSuccess 
                   title={"Transaction Successfull"}
                   description={"Additional Fees Paid Successfully"}
                 />
            )
         },
     })
}