import { Trash2 } from "lucide-react";
import { useBulkDeleteGradeScale } from "../../hooks/gradeScale/useBulkDeleteGradeScale";
import { useFormError } from "../../hooks/form/useFormError";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import { tr } from "../../i18n/T";
import CategoryList from "./CategoryList";

/**
 * Opened from the selection toolbar: the categories arrive as `bulkData`
 * (the toolbar icon) or `rowData.selectedGradeScales` (the dropdown).
 * Only the categories this action changes are sent: a category without a scale has
 * nothing to delete.
 */
function BulkDeleteGradeScale({ handleClose, rowData, bulkData }) {
  const selected = bulkData ?? rowData?.selectedGradeScales ?? [];
  const targets = selected.filter((category) => Boolean(category?.is_configured));
  const skipped = selected.length - targets.length;
  const { mutate, isPending } = useBulkDeleteGradeScale(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bulk Delete Grade Scale"));

  return (
    <ConfirmDialog
      icon={Trash2}
      tone="danger"
      title={tr("Delete Grade Scales")}
      description={
        targets.length === 0
          ? tr("None of the selected categories has a grade scale to delete.")
          : targets.length === 1
            ? tr("This removes every grade in this category and clears its maximum score. This cannot be undone.")
            : tr("This removes every grade in these {{n}} categories and clears their maximum scores. This cannot be undone.", { n: targets.length })
      }
      confirmLabel={tr("Yes, Delete")}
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
          {skipped === 1 ? tr("1 selected category has no grade scale and is left as it is.") : tr("{{n}} selected categories have no grade scale and are left as they are.", { n: skipped })}
        </small>
      )}
    </ConfirmDialog>
  );
}
export default BulkDeleteGradeScale;
