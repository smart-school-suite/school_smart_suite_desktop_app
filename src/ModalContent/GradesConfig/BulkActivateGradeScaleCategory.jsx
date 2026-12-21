import { CircleCheck } from "lucide-react";
import { useBulkActivateGradeScaleCategory } from "../../hooks/gradeScale/useBulkActivateGradeScaleCategory";
import { useFormError } from "../../hooks/form/useFormError";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { tr } from "../../i18n/T";
import CategoryList from "./CategoryList";

/**
 * Opened from the selection toolbar: the categories arrive as `bulkData`
 * (the toolbar icon) or `rowData.selectedGradeScales` (the dropdown).
 * Only the categories this action changes are sent: the API refuses the whole
 * request if any of them is already active.
 */
function BulkActivateGradeScaleCategory({ handleClose, rowData, bulkData }) {
  const selected = bulkData ?? rowData?.selectedGradeScales ?? [];
  const targets = selected.filter((category) => category?.status !== "active");
  const skipped = selected.length - targets.length;
  const { mutate, isPending } = useBulkActivateGradeScaleCategory(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bulk Activate Grade Scale Category"));

  return (
    <ConfirmDialog
      icon={CircleCheck}
      title={tr("Activate Grade Scales")}
      description={
        targets.length === 0
          ? tr("Every selected grade scale is already active.")
          : targets.length === 1
            ? tr("This grade scale becomes active again.")
            : tr("These {{n}} grade scales become active again.", { n: targets.length })
      }
      confirmLabel={tr("Yes, Activate")}
      onConfirm={() => {
        clearFormError();
        mutate(
          { grade_scale_category_ids: targets.map((category) => ({ category_id: category.id })) },
          { onError: handleServerError },
        );
      }}
      onCancel={handleClose}
      isPending={isPending}
      cancelDisabled={isPending}
      confirmDisabled={targets.length === 0}
      error={formError}
      errorRef={errorBannerRef}
      onDismissError={clearFormError}
    >
      <CategoryList categories={targets} />
      {skipped > 0 && targets.length > 0 && (
        <small className="text-muted">
          {skipped === 1 ? tr("1 selected scale is already active and is left as it is.") : tr("{{n}} selected scales are already active and are left as they are.", { n: skipped })}
        </small>
      )}
    </ConfirmDialog>
  );
}
export default BulkActivateGradeScaleCategory;
