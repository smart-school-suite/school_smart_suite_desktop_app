import { format, isValid, parseISO } from "date-fns";
import { Badge } from "../../components/Renderer/badges";
import { htmlToPlainText } from "../../utils/richText/richText";
import { tr } from "../../i18n/T";

/** Shared pieces of the single and bulk Delete Expense modals. */

export const expenseAmount = (expense) => Number(expense?.amount) || 0;

export const formatExpenseDate = (value) => {
  if (!value) return "—";
  const date = typeof value === "string" ? parseISO(value) : new Date(value);
  return isValid(date) ? format(date, "dd MMM yyyy") : "—";
};

/** One expense: its category, what it was for, when and how much. */
export function ExpenseRow({ expense, money, bordered = false, showStatus = false }) {
  return (
    <div
      className={`d-flex flex-row align-items-center gap-2 p-2 ${bordered ? "border-bottom" : ""}`}
    >
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="font-size-sm fw-semibold text-truncate">
          {expense.category_name || tr("Uncategorised")}
        </span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[formatExpenseDate(expense.date), htmlToPlainText(expense.description)]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
      {showStatus && expense.category_status === "inactive" && (
        <Badge status={expense.category_status} />
      )}
      <span className="font-size-sm fw-semibold flex-shrink-0">
        {money(expenseAmount(expense))}
      </span>
    </div>
  );
}

/** What deleting does, in plain words. */
export function DeleteExpenseConsequences({ count }) {
  const single = count === 1;
  return (
    <ul className="d-flex flex-column gap-1 font-size-sm m-0 ps-3">
      <li>
        {single ? tr("The expense is") : tr("The expenses are")} removed from the expense list and no
        longer {single ? "counts" : "count"} towards the school&apos;s spending totals and
        expense reports.
      </li>
      <li>
        {single ? tr("Its category stays") : tr("Their categories stay")}; only the{" "}
        {single ? "record is" : "records are"} removed.
      </li>
      <li>
        This can&apos;t be undone. To get {single ? "it" : "them"} back, record{" "}
        {single ? "the expense" : "the expenses"} again.
      </li>
      <li>
        If an amount, date or category is wrong, update the {single ? "expense" : "expenses"}{" "}
        instead.
      </li>
    </ul>
  );
}
