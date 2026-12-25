import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateResitExam } from "../../services/resitExam";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
export const useUpdateResitExam = (handleClose) => {
    const queryClient = useQueryClient();
    return useMutation({ 
        mutationFn:({ resitExamId, updateData }) => updateResitExam({resitExamId, updateData}),
        onSuccess:(_response, { resitExamId }) => {
            queryClient.invalidateQueries({ queryKey:["resitExams"] })
            queryClient.invalidateQueries({ queryKey:["resitExam", resitExamId] })
            queryClient.removeQueries({ queryKey:["resit-exam-update-rules", resitExamId] })
             if(handleClose){
                handleClose();
             }

             toast.custom(
                <ToastSuccess 
                  title={"Update Succesfull"}
                  description={"Resit Exam Updated Successfully"}
                />
             )
        },
    })
}