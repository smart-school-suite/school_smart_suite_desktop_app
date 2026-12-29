import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { updateDraftAnnouncement } from "../../services/announcement";
import { resetCreateAnnouncement } from "../../Slices/announcement/announcementSlice";
import { afterAnnouncementSaved } from "./announcementSaved";

/**
 * Saves a draft announcement again, or publishes it. Takes the request body
 * directly, or (older callers) as { updateData }.
 */
export const useUpdateAnnouncementDraft = (
  announcementId,
  handleClose,
  handleCloseDrawer,
) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: (payload) => updateDraftAnnouncement(payload?.updateData ?? payload),
    onSuccess: (_data, payload) => {
      const body = payload?.updateData ?? payload;
      handleClose?.();
      handleCloseDrawer?.();
      afterAnnouncementSaved(queryClient, {
        status: body?.status ?? "draft",
        announcementId: body?.announcement_id ?? announcementId,
      });
      dispatch(resetCreateAnnouncement());
    },
  });
};
