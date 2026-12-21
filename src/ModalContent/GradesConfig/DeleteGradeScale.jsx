import { Trash2 } from "lucide-react";
import { useDeleteGradeScale } from "../../hooks/gradeScale/useDeleteGradeScale";
import { useFormError } from "../../hooks/form/useFormError";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { tr } from "../../i18n/T";
import { nameOf } from "./CategoryList";

function DeleteGradeScale({ handleClose, rowData }) {
  const { mutate: deleteGradeScale, isPending } = useDeleteGradeScale(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Delete Grade Scale"));
  const configured = Boolean(rowData?.is_configured);

  return (
    <ConfirmDialog
      icon={Trash2}
      tone="danger"
      title={tr("Delete Grade Scale")}
      description={
        configured
          ? tr("This removes every grade in {{name}} and clears its maximum score. The category stays, so you can configure it again. This cannot be undone.", { name: nameOf(rowData) })
          : tr("{{name}} has no grade scale to delete.", { name: nameOf(rowData) })
      }
      confirmLabel={tr("Yes, Delete")}
      onConfirm={() => {
        clearFormError();
        deleteGradeScale(rowData.id, { onError: handleServerError });
      }}
      onCancel={handleClose}
      isPending={isPending}
      cancelDisabled={isPending}
      confirmDisabled={!configured}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    />
  );
}
export default DeleteGradeScale;
