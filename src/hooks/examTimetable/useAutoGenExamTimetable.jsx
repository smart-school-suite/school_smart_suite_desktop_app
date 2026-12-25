import { useMutation } from "@tanstack/react-query";
import { autoGenExamTimetable } from "../../services/examTimetable";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import { tr } from "../../i18n/T";

export const useAutoGenExamTimetable = () => {
     return useMutation({
         mutationFn:autoGenExamTimetable,
         onSuccess:() => {
             toast.custom(
                <ToastSuccess 
                  title={tr("Exam Timetable Generated")}
                  description={tr("Exam Timetable Generated Successfully")}
                />
             )
         },
     })
}