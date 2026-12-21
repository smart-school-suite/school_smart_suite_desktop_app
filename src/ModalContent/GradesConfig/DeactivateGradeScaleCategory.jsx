import { CircleOff } from "lucide-react";
import { useDeactivateGradeScaleCategory } from "../../hooks/gradeScale/useDeactivateGradeScaleCategory";
import { useFormError } from "../../hooks/form/useFormError";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { tr } from "../../i18n/T";
import { nameOf } from "./CategoryList";

function DeactivateGradeScaleCategory({ handleClose, rowData }) {
  const { mutate: deactivate, isPending } = useDeactivateGradeScaleCategory(handleClose, rowData.id);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Deactivate Grade Scale Category"));

  return (
    <ConfirmDialog
      icon={CircleOff}
      tone="danger"
      title={tr("Deactivate Grade Scale")}
      description={tr("{{name}} is marked inactive. Its grades are kept and you can activate it again at any time.", { name: nameOf(rowData) })}
      confirmLabel={tr("Yes, Deactivate")}
      onConfirm={() => {
        clearFormError();
        deactivate(rowData.id, { onError: handleServerError });
      }}
      onCancel={handleClose}
      isPending={isPending}
      cancelDisabled={isPending}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    />
  );
}
export default DeactivateGradeScaleCategory;
