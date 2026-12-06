import { useQuery } from "@tanstack/react-query";
import { getAllNotifications } from "../../services/notification";

export const NOTIFICATIONS_QUERY_KEY = ["notifications"];

/**
 * The signed-in admin's notifications ({ data: { unread: [], read: [] } }).
 * Checks for new ones every minute while the app is visible, and when the
 * window regains focus.
 */
export const useGetNotifications = (options = {}) =>
  useQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: getAllNotifications,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    ...options,
  });
