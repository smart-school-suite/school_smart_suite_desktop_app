import { useQuery } from "@tanstack/react-query";
import { getEventCategories } from "../../services/eventCategory";
import { retryUnlessEmpty } from "../../utils/query/emptyList";
export const useGetEventCategories = () => {
  return useQuery({
    queryKey: ["eventCategories"],
    queryFn: getEventCategories,
    retry: retryUnlessEmpty,
  });
};
