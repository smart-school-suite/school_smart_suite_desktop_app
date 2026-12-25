import { useDeleteExpenseCategory } from "../../hooks/expenseCategory/useDeleteExpenseCategory";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import { Badge } from "../../components/Renderer/badges";
import { Notice } from "../AdditionalFees/DeleteFeeParts";
import { htmlToPlainText } from "../../utils/richText/richText";
import T, { tr } from "../../i18n/T";

/**
 * Expenses keep a link to their category, so the API refuses to delete a
 * category that still has expenses. The modal says so up front (using
 * expenses_count from the list) instead of letting the delete fail.
 */
function DeleteCategory({ handleClose, rowData }) {
  const category = rowData ?? {};
  const { id: categoryId, name, description, status } = category;
  const hasCount = category.expenses_count !== undefined && category.expenses_count !== null;
  const expenseCount = Number(category.expenses_count) || 0;
  const inUse = hasCount && expenseCount > 0;
  const { mutate: deleteCategory, isPending } = useDeleteExpenseCategory(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Delete Category"));
  const handleDelete = () => {
    clearFormError();
    deleteCategory(categoryId, { onError: handleServerError });
  };
  const expenses = (n) => `${n} ${n === 1 ? "expense" : "expenses"}`;
  return (
    <div className="w-100 d-flex flex-column">
      <div
        className="border-bottom rounded-top-4 p-2 d-flex flex-row align-items-center justify-content-between"
        style={{ background: "#f9f9f9" }}
      >
        <span className="font-size-sm fw-semibold"><T>Delete Expense Category</T></span>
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
            <span className="font-size-sm fw-semibold text-truncate">{name || "—"}</span>
            <span className="font-size-xs text-iron-500 text-truncate">
              {hasCount ? tr("{{expenses}} filed under it", { expenses: expenses(expenseCount) }) : htmlToPlainText(description) || tr("Expense category")}
            </span>
          </div>
          {status && <Badge status={status} />}
        </div>
        {inUse ? (
          <Notice>
            {expenses(expenseCount)} {expenseCount === 1 ? "is" : "are"} filed under this
            category, so it can&apos;t be deleted without losing where that money went. Update{" "}
            {expenseCount === 1 ? "that expense" : "those expenses"} to another category first
            (Update All on the expenses page does several at once), then delete it.
          </Notice>
        ) : (
          <>
            <span className="font-size-sm fw-semibold"><T>What happens when you delete it</T></span>
            <ul className="d-flex flex-column gap-1 font-size-sm m-0 ps-3">
              <li>The category disappears from the category list and can&apos;t be picked for new expenses.</li>
              <li>This can&apos;t be undone. To use it again, create the category again.</li>
              {!hasCount && <li><T>If expenses are filed under it, the delete will be refused.</T></li>}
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
