import { useQuery } from "@tanstack/react-query";
import { getStudentCreationOptions } from "../../services/student";

export const useGetStudentCreationOptions = () => {
  return useQuery({
    queryKey: ["studentCreationOptions"],
    queryFn: () => getStudentCreationOptions(),
  });
};
