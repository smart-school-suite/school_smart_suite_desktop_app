import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateAdditionalFeeCategories } from "./additionalFeeKeys";
import { updateAdditionalFeeCategory } from "../../services/additionalFee";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useUpdateAdditionalFeeCategory = (handleClose) => {
     const queryClient = useQueryClient();
     return useMutation({ 
        mutationFn:({ categoryId, updateData }) => updateAdditionalFeeCategory(categoryId, updateData),
        onSuccess: () => {
             invalidateAdditionalFeeCategories(queryClient);
             if(handleClose){
               handleClose();
             }

             toast.custom(
               <ToastSuccess 
                 title={"Update Successfull"}
                 description={"Category Updated Successfully"}
               />
             )
        },
     })
}