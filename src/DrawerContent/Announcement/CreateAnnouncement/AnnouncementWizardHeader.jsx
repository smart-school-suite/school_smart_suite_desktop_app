import { Save, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { ModalButton } from "../../../components/DataTableComponents/ActionComponent";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { WizardStepBar } from "../../../components/CreationFlow/WizardSteps";
import Button from "../../../components/Buttons/Button";
import { useFormError } from "../../../hooks/form/useFormError";
import { resetCreateAnnouncement } from "../../../Slices/announcement/announcementSlice";
import {
  EMPTY_ANNOUNCEMENT_DRAFT_ERROR,
  useSaveAnnouncementDraft,
} from "../../../hooks/announcement/useSaveAnnouncementDraft";
import AnnouncementDiscardWarning from "../../../ModalContent/Announcement/AnnouncementDiscardWarning";
import { lastSavedLabel } from "../../../ModalContent/Events/CreateEvent";
import { MODAL_SIZE } from "@/constants/ui";
import T, { tr } from "../../../i18n/T";

const closeButtonStyle = {
  width: "2rem",
  height: "2rem",
  display: "grid",
  placeItems: "center",
  cursor: "pointer",
};

/** Drawer header: title, draft status, save draft and close, then the step bar. */
export function AnnouncementWizardHeader({ handleClose, disabled = false }) {
  const dispatch = useDispatch();
  const reduceMotion = useReducedMotion();
  const moduleState = useSelector((state) => state.announcement.createAnnouncement);
  const isDraft = Boolean(moduleState?.draftAnnouncementId);
  const isDirty = Boolean(moduleState?.isDirty);
  const { saveDraft, isSaving } = useSaveAnnouncementDraft(handleClose);
  const { formError, handleServerError, setFormError, clearFormError } =
    useFormError(tr("Failed To Save Draft"));
  const savedLabel = lastSavedLabel(moduleState?.draftUpdatedAt);
  const isBusy = disabled || isSaving;

  const handleSaveDraft = () => {
    clearFormError();
    saveDraft({
      onError: handleServerError,
      onEmpty: () => setFormError(EMPTY_ANNOUNCEMENT_DRAFT_ERROR),
    });
  };

  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between border-bottom p-2 font-size-sm gap-2">
        <div className="d-flex flex-row align-items-center gap-2" style={{ minWidth: 0 }}>
          <span className="fw-medium text-truncate">
            {isDraft ? tr("Edit draft announcement") : tr("Create Announcement")}
          </span>
          {isDraft && (
            <span
              className="rounded-pill px-2 fw-semibold flex-shrink-0 bg-primary-50 text-primary-600"
              style={{ fontSize: "0.65rem", lineHeight: "1.2rem" }}
            >
              <T>Draft</T>
            </span>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDirty ? "dirty" : "clean"}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.15 }}
              className="text-iron-400 text-truncate"
              style={{ fontSize: "0.72rem" }}
            >
              {isDirty ? tr("Unsaved changes") : isDraft && savedLabel ? savedLabel : ""}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="d-flex flex-row align-items-center gap-2 flex-shrink-0">
          <AnimatePresence initial={false}>
            {isDirty && (
              <motion.div
                key="save-draft"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 8 }}
                transition={{ duration: 0.18 }}
              >
                <Button
                  variant="secondary"
                  size="sm"
                  shape="pill"
                  icon={Save}
                  onClick={handleSaveDraft}
                  disabled={isBusy}
                  loading={isSaving}
                >
                  <T>Save draft</T>
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
          {isDirty ? (
            <ModalButton
              action={{ modalContent: AnnouncementDiscardWarning }}
              size={MODAL_SIZE.MD}
              rowData={{ handleCloseDrawer: handleClose }}
              closeOnOutsideClick={false}
              closeOnEscape={false}
            >
              <button
                className="bg-none border-none border rounded-circle"
                aria-label={tr("Close drawer")}
                style={closeButtonStyle}
                disabled={isBusy}
              >
                <X size={16} />
              </button>
            </ModalButton>
          ) : (
            <button
              className="bg-none border-none border rounded-circle"
              aria-label={tr("Close drawer")}
              onClick={() => {
                handleClose();
                dispatch(resetCreateAnnouncement());
              }}
              disabled={isBusy}
              style={closeButtonStyle}
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {formError && (
          <motion.div
            key="save-error"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <FormErrorBanner error={formError} onDismiss={clearFormError} className="mx-2 mt-2 mb-0" />
          </motion.div>
        )}
      </AnimatePresence>
      <WizardStepBar ariaLabel={tr("Announcement steps")} />
    </>
  );
}

/** Footer Cancel: asks to save a draft first when there are unsaved changes. */
export function AnnouncementWizardCancel({ handleClose }) {
  const dispatch = useDispatch();
  const isDirty = useSelector((state) => state.announcement.createAnnouncement.isDirty);
  return isDirty ? (
    <ModalButton
      action={{ modalContent: AnnouncementDiscardWarning }}
      size={MODAL_SIZE.MD}
      rowData={{ handleCloseDrawer: handleClose }}
      closeOnOutsideClick={false}
      closeOnEscape={false}
    >
      <Button variant="ghost"><T>Cancel</T></Button>
    </ModalButton>
  ) : (
    <Button
      variant="ghost"
      onClick={() => {
        handleClose();
        dispatch(resetCreateAnnouncement());
      }}
    >
      <T>Cancel</T>
    </Button>
  );
}
