import { useQuery } from "@tanstack/react-query";
import { getGradeScaleCategoryId } from "../../services/gradeScale";

export const useGetGradeScaleCategoryId = (
  categoryId,
  configType = null,
  maxScore = null,
) => {
  return useQuery({
    // The type and maximum score change what the API returns (a generated
    // scale or the saved one), so they are part of the key: otherwise the
    // wizard reuses the saved scale cached by "View Grades".
    queryKey: ["grade-scale-category", categoryId, configType, maxScore],
    queryFn: () => getGradeScaleCategoryId(categoryId, configType, maxScore),
    enabled: !!categoryId
  });
};
