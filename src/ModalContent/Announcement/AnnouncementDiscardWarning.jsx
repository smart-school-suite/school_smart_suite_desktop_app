import { Save } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { resetCreateAnnouncement } from "../../Slices/announcement/announcementSlice";
import {
  EMPTY_ANNOUNCEMENT_DRAFT_ERROR,
  useSaveAnnouncementDraft,
} from "../../hooks/announcement/useSaveAnnouncementDraft";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import { DialogHeader } from "../../components/Modals/ConfirmDialog";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";

/** Closing the announcement drawer with unsaved changes: save them as a draft, or discard them. */
function AnnouncementDiscardWarning({ handleClose, rowData }) {
  const { handleCloseDrawer } = rowData;
  const dispatch = useDispatch();
  const isDraftEdit = useSelector(
    (state) => Boolean(state.announcement.createAnnouncement?.draftAnnouncementId),
  );
  const { saveDraft, isSaving } = useSaveAnnouncementDraft(handleClose, handleCloseDrawer);
  const { formError, errorBannerRef, setFormError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Save Draft"));

  const handleDiscard = () => {
    handleClose();
    handleCloseDrawer();
    dispatch(resetCreateAnnouncement());
  };

  const handleSaveToDraft = () => {
    clearFormError();
    saveDraft({
      onError: handleServerError,
      onEmpty: () => setFormError(EMPTY_ANNOUNCEMENT_DRAFT_ERROR),
    });
  };

  return (
    <div className="w-100">
      <DialogHeader
        icon={Save}
        title={tr("Don't lose your progress")}
        onClose={handleClose}
        closeDisabled={isSaving}
      />
      <FormErrorBanner
        ref={errorBannerRef}
        error={formError}
        onDismiss={clearFormError}
        className="mx-2 mt-2 mb-0"
      />
      <div className="px-2 d-flex flex-column gap-1 font-size-sm pt-2">
        <span className="fw-semibold"><T>Save this announcement as a draft?</T></span>
        <p className="text-iron-500 mb-0">
          {isDraftEdit
            ? tr("You have unsaved changes to this draft. Save them to the draft, or discard them and keep the draft as it was.")
            : tr("You have unsaved changes. Save this announcement as a draft to finish it later, or discard it. Discarded changes cannot be recovered.")}
        </p>
      </div>
      <div className="mt-3 border-top p-2">
        <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100">
          <Button variant="secondary" className="w-50" onClick={handleDiscard} disabled={isSaving}>
            <T>Discard</T>
          </Button>
          <Button className="w-50" onClick={handleSaveToDraft} loading={isSaving}>
            <T>Save draft</T>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default AnnouncementDiscardWarning;
