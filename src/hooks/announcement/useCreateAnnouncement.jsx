import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createAnnouncement } from "../../services/announcement";
import { resetCreateAnnouncement } from "../../Slices/announcement/announcementSlice";
import { useDispatch } from "react-redux";
import { afterAnnouncementSaved } from "./announcementSaved";

/** Creates an announcement: published now, scheduled, or saved as a draft. */
export const useCreateAnnouncement = (handleClose, handleCloseDrawer) => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: createAnnouncement,
    onSuccess: (_data, payload) => {
      handleClose?.();
      handleCloseDrawer?.();
      afterAnnouncementSaved(queryClient, { status: payload?.status });
      dispatch(resetCreateAnnouncement());
    },
  });
};
