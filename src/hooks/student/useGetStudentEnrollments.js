import { useQuery } from "@tanstack/react-query";
import { getStudentEnrollments } from "../../services/student";

export const useGetStudentEnrollments = (studentId) =>
  useQuery({
    queryKey: ["studentEnrollments", studentId],
    queryFn: () => getStudentEnrollments(studentId),
    enabled: Boolean(studentId),
  });
