import { useQuery } from "@tanstack/react-query";
import { getSemesterHalls } from "../../services/semesterTimetableHelpers";

export const useGetSemesterHalls = (schoolSemesterId) =>
  useQuery({
    queryKey: ["semester-timetable-halls", schoolSemesterId],
    queryFn: () => getSemesterHalls(schoolSemesterId),
    enabled: Boolean(schoolSemesterId),
  });
