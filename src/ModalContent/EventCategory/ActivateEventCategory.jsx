import { CircleCheck } from "lucide-react";
import { useActivateEventCategory } from "../../hooks/eventCategory/useActivateEventCategory";
import { useFormError } from "../../hooks/form/useFormError";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { tr } from "../../i18n/T";

function ActivateEventCategory({ handleClose, rowData }) {
  const { mutate: activateEventCategory, isPending } = useActivateEventCategory(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Activate Event Category"));

  const handleActivate = () => {
    clearFormError();
    activateEventCategory(rowData?.id, { onError: handleServerError });
  };

  return (
    <ConfirmDialog
      icon={CircleCheck}
      title={tr("Activate category")}
      description={
        rowData?.name
          ? tr("{{name}} can be picked again when creating or editing an event.", { name: rowData.name })
          : tr("This category can be picked again when creating or editing an event.")
      }
      confirmLabel={tr("Activate")}
      cancelLabel={tr("Cancel")}
      onConfirm={handleActivate}
      onCancel={handleClose}
      isPending={isPending}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    />
  );
}
export default ActivateEventCategory;
