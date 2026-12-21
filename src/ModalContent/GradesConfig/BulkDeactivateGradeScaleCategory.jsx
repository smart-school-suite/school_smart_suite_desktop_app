import { CircleOff } from "lucide-react";
import { useBulkDeactivateGradeScaleCategory } from "../../hooks/gradeScale/useBulkDeactivateGradeScaleCategory";
import { useFormError } from "../../hooks/form/useFormError";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { tr } from "../../i18n/T";
import CategoryList from "./CategoryList";

/**
 * Opened from the selection toolbar: the categories arrive as `bulkData`
 * (the toolbar icon) or `rowData.selectedGradeScales` (the dropdown).
 * Only the categories this action changes are sent: the API refuses the whole
 * request if any of them is already inactive.
 */
function BulkDeactivateGradeScaleCategory({ handleClose, rowData, bulkData }) {
  const selected = bulkData ?? rowData?.selectedGradeScales ?? [];
  const targets = selected.filter((category) => category?.status !== "inactive");
  const skipped = selected.length - targets.length;
  const { mutate, isPending } = useBulkDeactivateGradeScaleCategory(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bulk Deactivate Grade Scale Category"));

  return (
    <ConfirmDialog
      icon={CircleOff}
      tone="danger"
      title={tr("Deactivate Grade Scales")}
      description={
        targets.length === 0
          ? tr("Every selected grade scale is already inactive.")
          : targets.length === 1
            ? tr("This grade scale is marked inactive. Its grades are kept.")
            : tr("These {{n}} grade scales are marked inactive. Their grades are kept.", { n: targets.length })
      }
      confirmLabel={tr("Yes, Deactivate")}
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
          {skipped === 1 ? tr("1 selected scale is already inactive and is left as it is.") : tr("{{n}} selected scales are already inactive and are left as they are.", { n: skipped })}
        </small>
      )}
    </ConfirmDialog>
  );
}
export default BulkDeactivateGradeScaleCategory;
