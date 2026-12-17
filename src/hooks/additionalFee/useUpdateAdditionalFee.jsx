import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateAdditionalFees } from "./additionalFeeKeys";
import { updateAdditionalFee } from "../../services/additionalFee";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useUpdateAdditionalFee = (handleClose, additionalFeeId) => {
    const queryClient = useQueryClient();
    return useMutation({
         mutationFn: ({ additionalFeeId, updateData }) => updateAdditionalFee(additionalFeeId, updateData),
         onSuccess: () => {
             invalidateAdditionalFees(queryClient, additionalFeeId);
             if(handleClose){
                handleClose();
             }

             toast.custom(
                <ToastSuccess 
                  title={"Update Successful"}
                  description={"Additional Fees Updated Successfully"}
                />
             )
         },
    })
}