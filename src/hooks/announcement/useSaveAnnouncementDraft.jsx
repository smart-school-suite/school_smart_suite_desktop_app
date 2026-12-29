import { useSelector } from "react-redux";
import { useCreateAnnouncement } from "./useCreateAnnouncement";
import { useUpdateAnnouncementDraft } from "./useUpdateAnnouncementDraft";
import {
  buildAnnouncementPayload,
  hasAnnouncementDraftContent,
} from "../../utils/announcement/announcementWizard";
import { tr } from "../../i18n/T";

export const EMPTY_ANNOUNCEMENT_DRAFT_ERROR = {
  get title() { return tr("Nothing To Save Yet"); },
  get messages() {
    return [tr("Add at least one detail (for example a title, message or audience) before saving a draft.")];
  },
};

/** Saves the drawer as a draft: creates one, or updates the draft being edited. */
export function useSaveAnnouncementDraft(handleClose, handleCloseDrawer) {
  const moduleState = useSelector((state) => state.announcement.createAnnouncement);
  const { mutate: create, isPending: isCreating } = useCreateAnnouncement(handleClose, handleCloseDrawer);
  const { mutate: update, isPending: isUpdating } = useUpdateAnnouncementDraft(
    moduleState?.draftAnnouncementId,
    handleClose,
    handleCloseDrawer,
  );
  const saveDraft = ({ onError, onEmpty }) => {
    if (!hasAnnouncementDraftContent(moduleState)) {
      onEmpty?.();
      return;
    }
    const payload = buildAnnouncementPayload(moduleState, { status: "draft" });
    (moduleState?.draftAnnouncementId ? update : create)(payload, { onError });
  };
  return { saveDraft, isSaving: isCreating || isUpdating };
}
