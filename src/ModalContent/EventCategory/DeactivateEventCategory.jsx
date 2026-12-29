import { CircleSlash } from "lucide-react";
import { useDeactivateEventCategory } from "../../hooks/eventCategory/useDeactivateEventCategory";
import { useFormError } from "../../hooks/form/useFormError";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { tr } from "../../i18n/T";

function DeactivateEventCategory({ handleClose, rowData }) {
  const { mutate: deactivateEventCategory, isPending } = useDeactivateEventCategory(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Deactivate Event Category"));

  const handleDeactivate = () => {
    clearFormError();
    deactivateEventCategory(rowData?.id, { onError: handleServerError });
  };

  return (
    <ConfirmDialog
      icon={CircleSlash}
      tone="danger"
      title={tr("Deactivate category")}
      description={
        rowData?.name
          ? tr("{{name}} can no longer be picked for new events. Events already in it keep it, and you can activate it again at any time.", { name: rowData.name })
          : tr("This category can no longer be picked for new events. Events already in it keep it, and you can activate it again at any time.")
      }
      confirmLabel={tr("Deactivate")}
      cancelLabel={tr("Cancel")}
      onConfirm={handleDeactivate}
      onCancel={handleClose}
      isPending={isPending}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    />
  );
}
export default DeactivateEventCategory;
