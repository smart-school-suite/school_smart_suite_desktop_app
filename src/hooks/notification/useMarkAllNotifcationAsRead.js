import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markAllNotificationAsRead } from "../../services/notification";
import { NOTIFICATIONS_QUERY_KEY } from "./useGetNotification";

/**
 * Marks every notification as read. The list updates straight away (unread
 * items move to read) and goes back if the request fails.
 */
export const useMarkAllNotificationsAsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationAsRead,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      const previous = queryClient.getQueryData(NOTIFICATIONS_QUERY_KEY);
      queryClient.setQueryData(NOTIFICATIONS_QUERY_KEY, (current) => {
        const lists = current?.data;
        if (!lists || !Array.isArray(lists.unread) || lists.unread.length === 0) return current;
        const readAt = new Date().toISOString();
        return {
          ...current,
          data: {
            ...lists,
            unread: [],
            read: [...lists.unread.map((item) => ({ ...item, read_at: readAt })), ...(Array.isArray(lists.read) ? lists.read : [])],
          },
        };
      });
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous !== undefined) queryClient.setQueryData(NOTIFICATIONS_QUERY_KEY, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY }),
  });
};
