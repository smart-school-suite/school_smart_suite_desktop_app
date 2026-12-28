import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getSchoolTeachers } from "../../services/teacher";

/** Teachers of the school's other branches who can be added to this one. */
export const useGetSchoolTeachers = (search, options = {}) => {
  return useQuery({
    queryKey: ["school-teachers", search],
    queryFn: () => getSchoolTeachers(search),
    placeholderData: keepPreviousData,
    ...options,
  });
};
