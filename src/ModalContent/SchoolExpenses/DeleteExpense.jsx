import { useSelector } from "react-redux";
import { useDeleteSchoolExpense } from "../../hooks/schoolExpenses/useDeleteSchoolExpense";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import { formatMoney } from "../../utils/finance/additionalFeePayment";
import { DeleteExpenseConsequences, ExpenseRow } from "./DeleteExpenseParts";
import T, { tr } from "../../i18n/T";

function DeleteExpense({ handleClose, rowData }) {
  const expense = rowData ?? {};
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = (value) => formatMoney(value, currency);
  const { mutate: deleteExpense, isPending } = useDeleteSchoolExpense(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Delete Expense"));
  const handleDelete = () => {
    clearFormError();
    deleteExpense(expense.id, { onError: handleServerError });
  };
  return (
    <div className="w-100 d-flex flex-column">
      <div
        className="border-bottom rounded-top-4 p-2 d-flex flex-row align-items-center justify-content-between"
        style={{ background: "#f9f9f9" }}
      >
        <span className="font-size-sm fw-semibold"><T>Delete Expense</T></span>
        <CloseButton onClick={() => handleClose()} />
      </div>
      <div className="d-flex flex-column gap-2 p-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-0"
        />
        <div className="border rounded-3">
          <ExpenseRow expense={expense} money={money} showStatus />
        </div>
        <span className="font-size-sm fw-semibold"><T>What happens when you delete it</T></span>
        <DeleteExpenseConsequences count={1} />
      </div>
      <div className="border-top p-2 d-flex flex-row align-items-center gap-2">
        <Button variant="secondary" className="w-50" onClick={handleClose}>
          <T>Cancel</T>
        </Button>
        <Button danger className="w-50" onClick={handleDelete} loading={isPending}>
          <T>Delete Expense</T>
        </Button>
      </div>
    </div>
  );
}
export default DeleteExpense;
