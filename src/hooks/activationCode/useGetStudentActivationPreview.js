import { useQuery } from "@tanstack/react-query";
import { getStudentActivationPreview } from "../../services/activationCode";

export const useGetStudentActivationPreview = (studentId) => {
  return useQuery({
    queryKey: ["studentActivationPreview", studentId],
    queryFn: () => getStudentActivationPreview(studentId),
    enabled: Boolean(studentId),
    retry: false,
  });
};
