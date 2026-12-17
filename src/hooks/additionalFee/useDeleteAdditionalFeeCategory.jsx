import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateAdditionalFeeCategories } from "./additionalFeeKeys";
import { deleteAdditionalFeeCategory } from "../../services/additionalFee";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useDeleteAdditionalFeeCategory = (handleClose) => {
     const queryClient = useQueryClient();
     return useMutation({
        mutationFn:deleteAdditionalFeeCategory,
        onSuccess: () => {
             invalidateAdditionalFeeCategories(queryClient);
             if(handleClose){
               handleClose();
             }

             toast.custom(
               <ToastSuccess 
                 title={"Delete Successfull"}
                 description={"Additional Fee Category Deleted Successfully"}
               />
             )
        }, 
     });
}