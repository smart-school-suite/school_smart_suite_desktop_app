import { useSelector } from "react-redux";
import { useBulkDeleteSchoolExpenses } from "../../hooks/schoolExpenses/useBulkDeleteSchoolExpenses";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import { formatMoney } from "../../utils/finance/additionalFeePayment";
import { DeleteExpenseConsequences, ExpenseRow, expenseAmount } from "./DeleteExpenseParts";
import T, { tr } from "../../i18n/T";

/**
 * The API deletes all the selected expenses or none, so the modal lists
 * exactly what goes and how much spending it removes from the totals.
 */
function BulkDeleteExpense({ handleClose, resetAll, bulkData }) {
  const expenses = Array.isArray(bulkData) ? bulkData : [];
  const count = expenses.length;
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = (value) => formatMoney(value, currency);
  const total = expenses.reduce((sum, expense) => sum + expenseAmount(expense), 0);
  const categories = new Set(expenses.map((expense) => expense.category_name).filter(Boolean)).size;
  const { mutate: deleteAll, isPending } = useBulkDeleteSchoolExpenses(handleClose, resetAll);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Delete Expenses"));
  const handleDelete = () => {
    clearFormError();
    deleteAll(
      { expenseIds: expenses.map((expense) => ({ expense_id: expense.id })) },
      { onError: handleServerError },
    );
  };
  const noun = count === 1 ? "expense" : "expenses";
  return (
    <div className="w-100 d-flex flex-column">
      <div
        className="border-bottom rounded-top-4 p-2 d-flex flex-row align-items-center justify-content-between"
        style={{ background: "#f9f9f9" }}
      >
        <span className="font-size-sm fw-semibold">
          Delete {count} {count === 1 ? tr("Expense") : tr("Expenses")}
        </span>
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
          <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom">
            <span className="font-size-sm text-iron-500">
              {count} {noun}
              {categories > 0 && ` · ${categories} ${categories === 1 ? "category" : "categories"}`}
            </span>
            <span className="font-size-sm fw-semibold">{money(total)}</span>
          </div>
          <div style={{ maxHeight: "32dvh", overflowY: "auto" }}>
            {expenses.map((expense, index) => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                money={money}
                bordered={index < count - 1}
              />
            ))}
          </div>
        </div>
        <span className="font-size-sm fw-semibold"><T>What happens when you delete them</T></span>
        <DeleteExpenseConsequences count={count} />
        <span className="font-size-xs text-iron-500">
          All {count} are deleted together: if any of them was already removed, nothing is
          deleted.
        </span>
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
          disabled={count === 0}
        >
          Delete {count} {count === 1 ? tr("Expense") : tr("Expenses")}
        </Button>
      </div>
    </div>
  );
}
export default BulkDeleteExpense;
