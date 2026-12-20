import Button, { CloseButton } from "../../components/Buttons/Button";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { Badge } from "../../components/Renderer/badges";
import { useSetExpenseCategoryStatus } from "../../hooks/expenseCategory/useSetExpenseCategoryStatus";
import { useFormError } from "../../hooks/form/useFormError";
import { htmlToPlainText } from "../../utils/richText/richText";
import T from "../../i18n/T";

/**
 * Activate or deactivate expense categories, single or bulk. Deactivating
 * only stops new spending being filed under them: expenses already recorded
 * keep their category.
 */

const MAX_ROWS = 6;
const plural = (n, one, many) => (n === 1 ? one : many);

const COPY = {
  active: {
    title: (n) => plural(n, "Activate Category", "Activate Categories"),
    confirm: (n) => plural(n, "Activate Category", `Activate ${n} Categories`),
    error: "Failed To Activate Category",
    already: "Already active",
    consequences: (n) => [
      `${plural(n, "The category shows", "The categories show")} again when recording or updating expenses, so new spending can be filed under ${plural(n, "it", "them")}.`,
      "Expenses already recorded are not changed.",
    ],
  },
  inactive: {
    title: (n) => plural(n, "Deactivate Category", "Deactivate Categories"),
    confirm: (n) => plural(n, "Deactivate Category", `Deactivate ${n} Categories`),
    error: "Failed To Deactivate Category",
    already: "Already inactive",
    consequences: (n) => [
      `${plural(n, "The category is", "The categories are")} hidden when recording or updating expenses, and new expenses can't be filed under ${plural(n, "it", "them")}.`,
      "Expenses already recorded keep their category and still count in spending totals and reports.",
      `You can activate ${plural(n, "it", "them")} again at any time.`,
    ],
  },
};

function CategoryStatusModal({ status, categories, handleClose, resetAll }) {
  const copy = COPY[status];
  const list = (categories ?? []).filter(Boolean);
  const toChange = list.filter((item) => (item.status ?? "active") !== status);
  const count = toChange.length;
  const { mutate: setStatus, isPending } = useSetExpenseCategoryStatus(handleClose, resetAll);
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError(copy.error);
  const shown = list.slice(0, MAX_ROWS);

  const handleConfirm = () => {
    clearFormError();
    setStatus(
      { categoryIds: toChange.map((item) => item.id), status },
      { onError: handleServerError },
    );
  };

  return (
    <div className="w-100 d-flex flex-column">
      <div
        className="border-bottom rounded-top-4 p-2 d-flex flex-row align-items-center justify-content-between"
        style={{ background: "#f9f9f9" }}
      >
        <span className="font-size-sm fw-semibold">{copy.title(Math.max(list.length, 1))}</span>
        <CloseButton onClick={() => handleClose()} />
      </div>
      <div className="d-flex flex-column gap-2 p-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-0"
        />
        <div className="border rounded-3 d-flex flex-column">
          {list.length === 0 && (
            <span className="p-2 font-size-sm text-iron-500"><T>No categories selected.</T></span>
          )}
          {shown.map((item, index) => {
            const unchanged = (item.status ?? "active") === status;
            const expenses = Number(item.expenses_count);
            return (
              <div
                key={item.id}
                className={`d-flex flex-row align-items-center gap-2 p-2 ${
                  index < shown.length - 1 || list.length > MAX_ROWS ? "border-bottom" : ""
                }`}
              >
                <div className="d-flex flex-column overflow-hidden flex-grow-1">
                  <span className="font-size-sm fw-semibold text-truncate">{item.name || "—"}</span>
                  <span className="font-size-xs text-iron-500 text-truncate">
                    {unchanged
                      ? copy.already
                      : item.expenses_count !== undefined && item.expenses_count !== null && Number.isFinite(expenses)
                        ? `${expenses} ${plural(expenses, "expense", "expenses")} filed under it`
                        : htmlToPlainText(item.description) || "Expense category"}
                  </span>
                </div>
                {item.status && <Badge status={item.status} />}
              </div>
            );
          })}
          {list.length > MAX_ROWS && (
            <span className="p-2 font-size-xs text-iron-500">and {list.length - MAX_ROWS} more</span>
          )}
        </div>
        {count > 0 ? (
          <>
            <span className="font-size-sm fw-semibold"><T>What happens</T></span>
            <ul className="d-flex flex-column gap-1 font-size-sm m-0 ps-3">
              {copy.consequences(count).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </>
        ) : (
          list.length > 0 && (
            <span className="font-size-sm text-iron-500">
              Nothing to change: {plural(list.length, "this category is", "every selected category is")}{" "}
              {status === "active" ? "already active" : "already inactive"}.
            </span>
          )
        )}
      </div>
      <div className="border-top p-2 d-flex flex-row align-items-center gap-2">
        <Button variant="secondary" className="w-50" onClick={handleClose}>
          <T>Cancel</T>
        </Button>
        <Button
          danger={status === "inactive"}
          className="w-50"
          onClick={handleConfirm}
          loading={isPending}
          disabled={count === 0}
        >
          {count === 0 ? "Nothing To Change" : copy.confirm(count)}
        </Button>
      </div>
    </div>
  );
}

export function ActivateCategory({ handleClose, rowData }) {
  return <CategoryStatusModal status="active" categories={[rowData]} handleClose={handleClose} />;
}

export function DeactivateCategory({ handleClose, rowData }) {
  return <CategoryStatusModal status="inactive" categories={[rowData]} handleClose={handleClose} />;
}

export function BulkActivateCategories({ handleClose, resetAll, bulkData }) {
  return (
    <CategoryStatusModal
      status="active"
      categories={bulkData?.selectedCategories ?? bulkData}
      handleClose={handleClose}
      resetAll={resetAll ?? bulkData?.resetAll}
    />
  );
}

export function BulkDeactivateCategories({ handleClose, resetAll, bulkData }) {
  return (
    <CategoryStatusModal
      status="inactive"
      categories={bulkData?.selectedCategories ?? bulkData}
      handleClose={handleClose}
      resetAll={resetAll ?? bulkData?.resetAll}
    />
  );
}
