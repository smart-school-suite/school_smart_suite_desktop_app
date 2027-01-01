import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getTransferDestinations } from "../../services/studentTransfer";

/** Branches a student can be transferred to, searched by school or branch name. */
export const useGetTransferDestinations = (search) =>
  useQuery({
    queryKey: ["studentTransferDestinations", search],
    queryFn: () => getTransferDestinations(search),
    placeholderData: keepPreviousData,
  });
