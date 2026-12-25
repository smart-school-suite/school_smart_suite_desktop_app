import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTimetableByAvailability } from "../../services/timetable";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import ToastWarning from "../../components/Toast/ToastWarning";
import { tr } from "../../i18n/T";
export const useUpdateTimetableByAvailability = () => {
    const queryClient = useQueryClient();
    return useMutation({
         mutationFn:({ updateData }) => updateTimetableByAvailability(updateData),
         onSuccess:(schoolSemesterId) => {
            queryClient.removeQueries({ queryKey:["timetable", schoolSemesterId]});
            if(handleClose){
                handleClose();
            }

            toast.custom(
                <ToastSuccess
                    title={tr("Timetable Updated Successfully")}
                    description={tr("Your timetable has been updated successfully.")}
                />
            )
         },
         onError: () => {
             toast.custom(
                 <ToastWarning
                     title={tr("Oops Something Went Wrong")}
                     description={tr("Couldn't update timetable, please try again.")}
                 />
             );
         },
    })
}