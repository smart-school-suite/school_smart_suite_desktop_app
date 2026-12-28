import { useQuery } from "@tanstack/react-query";
import { getTeacherBranches } from "../../services/teacher";

/** data: { teacher, branches[], transfer_branches[] }, within this school. */
export const useGetTeacherBranches = (teacherId) => {
  return useQuery({
    queryKey: ["teacher-branches", teacherId],
    queryFn: () => getTeacherBranches(teacherId),
    enabled: !!teacherId,
  });
};
