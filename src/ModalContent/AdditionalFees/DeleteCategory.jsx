import { useDeleteAdditionalFeeCategory } from "../../hooks/additionalFee/useDeleteAdditionalFeeCategory";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import { Badge } from "../../components/Renderer/badges";
import { Notice } from "./DeleteFeeParts";
import T, { tr } from "../../i18n/T";

/**
 * Students billed under a category keep a link to it, so the API refuses to
 * delete a category that still has fees. The modal says so up front (using
 * fees_count from the list) instead of letting the delete fail.
 */
function DeleteCategory({ handleClose, rowData }) {
  const category = rowData ?? {};
  const { id: categoryId, title, description, status } = category;
  const hasCount = category.fees_count !== undefined && category.fees_count !== null;
  const feeCount = Number(category.fees_count) || 0;
  const unpaidCount = Number(category.unpaid_fees_count) || 0;
  const inUse = hasCount && feeCount > 0;
  const { mutate: deleteCategory, isPending } =
    useDeleteAdditionalFeeCategory(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Delete Category"));
  const handleDelete = () => {
    clearFormError();
    deleteCategory(categoryId, { onError: handleServerError });
  };
  const fees = (n) => `${n} ${n === 1 ? "fee" : "fees"}`;
  return (
    <div className="w-100 d-flex flex-column">
      <div
        className="border-bottom rounded-top-4 p-2 d-flex flex-row align-items-center justify-content-between"
        style={{ background: "#f9f9f9" }}
      >
        <span className="font-size-sm fw-semibold"><T>Delete Fee Category</T></span>
        <CloseButton onClick={() => handleClose()} />
      </div>
      <div className="d-flex flex-column gap-2 p-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-0"
        />
        <div className="border rounded-3 d-flex flex-row align-items-center gap-2 p-2">
          <div className="d-flex flex-column overflow-hidden flex-grow-1">
            <span className="font-size-sm fw-semibold text-truncate">{title || "—"}</span>
            <span className="font-size-xs text-iron-500 text-truncate">
              {hasCount ? `${fees(feeCount)} billed` : description || tr("Additional fee category")}
            </span>
          </div>
          {status && <Badge status={status} />}
        </div>
        {inUse ? (
          <Notice>
            {fees(feeCount)} {feeCount === 1 ? "was" : "were"} billed under this category
            {unpaidCount > 0 ? tr(" ({{unpaidCount}} not fully paid)", { unpaidCount }) : ""}, so it can&apos;t be
            deleted without wiping students&apos; charges and payment history. Delete its fees first
            if you really need it gone.
          </Notice>
        ) : (
          <>
            <span className="font-size-sm fw-semibold"><T>What happens when you delete it</T></span>
            <ul className="d-flex flex-column gap-1 font-size-sm m-0 ps-3">
              <li><T>The category disappears from the category list and from the billing drawers.</T></li>
              <li><T>Fee imports that name this category will be rejected.</T></li>
              <li>
                This can&apos;t be undone. To use it again, create the category again.
              </li>
              {!hasCount && (
                <li><T>If students were billed under it, the delete will be refused.</T></li>
              )}
            </ul>
          </>
        )}
      </div>
      <div className="border-top p-2 d-flex flex-row align-items-center gap-2">
        <Button variant="secondary" className="w-50" onClick={handleClose}>
          <T>Cancel</T>
        </Button>
        <Button
          danger
          className="w-50"
          onClick={handleDelete}
          loading={isPending}
          disabled={inUse}
        >
          {inUse ? tr("Can't Delete") : tr("Delete Category")}
        </Button>
      </div>
    </div>
  );
}
export default DeleteCategory;
