import FormErrorBanner from "../errors/FormErrorBanner";
import Button, { CloseButton } from "../Buttons/Button";
/**
 * Dialog body for confirmations rendered inside ModalButton / CustomModal.
 *
 *   <ConfirmDialog
 *     title="Publish election"
 *     description="Participants will see the schedule."
 *     confirmLabel="Publish"
 *     onConfirm={handlePublish}
 *     onCancel={handleClose}
 *     isPending={isPending}
 *     error={formError} errorRef={errorBannerRef} onDismissError={clearFormError}
 *     tone="danger"                 // red confirm button
 *     confirmDisabled={!reason}
 *     hideConfirm                   // explanation only: a single Close button
 *   >
 *     optional extra content (e.g. a remarks field)
 *   </ConfirmDialog>
 */
export function DialogHeader({ icon: HeaderIcon, title, description, tone = "primary", onClose, closeDisabled = false }) {
  return (
    <div className="dialog-header border-bottom rounded-top-4 px-3 py-2 d-flex flex-row align-items-center justify-content-between gap-2 bg-iron-50">
      <div className="d-flex flex-row align-items-center gap-2 overflow-hidden">
        {HeaderIcon && (
          <HeaderIcon size={16} className={`flex-shrink-0 ${tone === "danger" ? "text-red-500" : "text-primary-500"}`} />
        )}
        <div className="d-flex flex-column overflow-hidden">
          <span className="font-size-sm fw-semibold text-truncate">{title}</span>
          {description && <span className="font-size-xs text-iron-500 fw-light">{description}</span>}
        </div>
      </div>
      <CloseButton
        className="flex-shrink-0"
        onClick={() => onClose?.()}
        disabled={closeDisabled}
      />
    </div>
  );
}

export default function ConfirmDialog({
  title,
  description,
  icon: HeaderIcon,
  children,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  isPending = false,
  confirmDisabled = false,
  cancelDisabled = false,
  tone = "primary",
  hideConfirm = false,
  error,
  errorRef,
  onDismissError,
}) {
  return (
    <div className="w-100 d-flex flex-column">
      <DialogHeader icon={HeaderIcon} title={title} tone={tone} onClose={onCancel} closeDisabled={cancelDisabled} />
      <FormErrorBanner ref={errorRef} error={error} onDismiss={onDismissError} className="mx-3 mt-3 mb-0" />
      <div className="px-3 pt-3 pb-2 d-flex flex-column gap-3 font-size-sm">
        {description && <p className="m-0 text-iron-600" style={{ lineHeight: 1.6 }}>{description}</p>}
        {children}
      </div>
      <div className="border-top px-3 py-2 mt-2 d-flex flex-row align-items-center justify-content-end gap-2">
        <Button
          variant="secondary"
          className={hideConfirm ? "w-100" : "w-50"}
          onClick={() => onCancel?.()}
          disabled={cancelDisabled}
        >
          {cancelLabel}
        </Button>
        {!hideConfirm && (
          <Button
            className="w-50"
            danger={tone === "danger"}
            onClick={() => onConfirm?.()}
            disabled={confirmDisabled}
            loading={isPending}
          >
            {confirmLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
