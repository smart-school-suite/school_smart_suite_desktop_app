import { useQuery } from "@tanstack/react-query";
import { getAnnouncementCategoryDetails } from "../../services/announcement";

export const useGetAnnouncementCategoryDetails = (categoryId) => {
  return useQuery({
    // Under the list key: creating, updating or deleting a category refreshes it too.
    queryKey: ["announcementCategories", categoryId],
    queryFn: () => getAnnouncementCategoryDetails(categoryId),
    enabled: !!categoryId,
  });
};
