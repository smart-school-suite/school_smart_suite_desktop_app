import { CircleCheck } from "lucide-react";
import { useActivateGradeScaleCategory } from "../../hooks/gradeScale/useActivateGradeScaleCategory";
import { useFormError } from "../../hooks/form/useFormError";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { tr } from "../../i18n/T";
import { nameOf } from "./CategoryList";

function ActivateGradeScaleCategory({ handleClose, rowData }) {
  const { mutate: activate, isPending } = useActivateGradeScaleCategory(handleClose, rowData.id);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Activate Grade Scale Category"));

  return (
    <ConfirmDialog
      icon={CircleCheck}
      title={tr("Activate Grade Scale")}
      description={tr("{{name}} becomes active again. You can deactivate it at any time.", { name: nameOf(rowData) })}
      confirmLabel={tr("Yes, Activate")}
      onConfirm={() => {
        clearFormError();
        activate(rowData.id, { onError: handleServerError });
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
export default ActivateGradeScaleCategory;
