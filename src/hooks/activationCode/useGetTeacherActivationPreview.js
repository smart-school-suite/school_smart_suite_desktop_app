import { useQuery } from "@tanstack/react-query";
import { getTeacherActivationPreview } from "../../services/activationCode";

export const useGetTeacherActivationPreview = (teacherId) => {
  return useQuery({
    queryKey: ["teacherActivationPreview", teacherId],
    queryFn: () => getTeacherActivationPreview(teacherId),
    enabled: Boolean(teacherId),
    retry: false,
  });
};
