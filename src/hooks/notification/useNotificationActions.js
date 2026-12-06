import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAllNotifications, deleteNotification, markNotificationAsRead } from "../../services/notification";
import { NOTIFICATIONS_QUERY_KEY } from "./useGetNotification";

/**
 * Optimistic mutation on the cached notifications ({ data: { unread, read } }):
 * the list changes straight away and goes back if the request fails.
 */
const useOptimisticNotifications = (mutationFn, update) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      const previous = queryClient.getQueryData(NOTIFICATIONS_QUERY_KEY);
      queryClient.setQueryData(NOTIFICATIONS_QUERY_KEY, (current) => {
        const lists = current?.data;
        if (!lists) return current;
        const unread = Array.isArray(lists.unread) ? lists.unread : [];
        const read = Array.isArray(lists.read) ? lists.read : [];
        return { ...current, data: { ...lists, ...update({ unread, read }, variables) } };
      });
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous !== undefined) queryClient.setQueryData(NOTIFICATIONS_QUERY_KEY, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY }),
  });
};

/** Marks one notification as read: mutate(notificationId). */
export const useMarkNotificationAsRead = () =>
  useOptimisticNotifications(markNotificationAsRead, ({ unread, read }, id) => {
    const item = unread.find((entry) => entry?.id === id);
    if (!item) return { unread, read };
    return {
      unread: unread.filter((entry) => entry?.id !== id),
      read: [{ ...item, read_at: new Date().toISOString() }, ...read],
    };
  });

/** Deletes one notification: mutate(notificationId). */
export const useDeleteNotification = () =>
  useOptimisticNotifications(deleteNotification, ({ unread, read }, id) => ({
    unread: unread.filter((entry) => entry?.id !== id),
    read: read.filter((entry) => entry?.id !== id),
  }));

/** Deletes every notification: mutate(). */
export const useDeleteAllNotifications = () =>
  useOptimisticNotifications(deleteAllNotifications, () => ({ unread: [], read: [] }));
